import { createClient, type Client } from "@osdk/client";
import { type AuthenticatedActorPrincipal, LocalFoundryV2Engine } from "./local-foundry-v2";
import { CANONICAL_BOT_PROFILE_ID } from "./semantic-ui-bridge";
import { isTauriHostAvailable, tauriOsdkProxy } from "./tauri-ipc";
import {
  DEFAULT_YATAVERSE_SQL_URL,
  YataverseSqlAdapterError,
  assertSafeYataverseBaseUrl,
  isLoopbackHostname,
} from "./yataverse-sql-adapter";

export const DEFAULT_TSUKURU_OSDK_URL = DEFAULT_YATAVERSE_SQL_URL;
export const DEFAULT_TSUKURU_LOOPBACK_URL: string | null = null;
export const DEFAULT_TSUKURU_ONTOLOGY_RID = "ri.ontology.yataverse.ontology.tsukuru";

export function resolveExplicitLoopbackUrl(overrideUrl?: string | null): string | null {
  let raw: string | null = null;
  if (overrideUrl !== undefined) {
    raw = overrideUrl === null ? null : overrideUrl.trim();
  } else {
    const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    const fromEnv = viteEnv?.VITE_TSUKURU_LOOPBACK_URL;
    if (typeof fromEnv === "string" && fromEnv.trim().length > 0) {
      raw = fromEnv.trim();
    }
  }
  if (!raw) {
    return null;
  }
  const validated = assertSafeYataverseBaseUrl(raw, { allowLoopbackHttp: true });
  const parsed = new URL(validated);
  if (!isLoopbackHostname(parsed.hostname)) {
    throw new YataverseSqlAdapterError(
      "NON_LOOPBACK_ENDPOINT",
      `Explicit loopback URL must point to a loopback host, got '${validated}'.`,
    );
  }
  return validated;
}

/**
 * Test-only human principal fixture for isolated non-Tauri unit/UI tests (`preferTauriBridge: false`).
 * MUST NOT be used in `src/main.tsx` or product native Tauri execution paths.
 */
export const DEFAULT_HUMAN_PRINCIPAL: AuthenticatedActorPrincipal = {
  actorKind: "human",
  actorId: "did:web:awai.network",
};

export const CANONICAL_BOT_PRINCIPAL: AuthenticatedActorPrincipal = {
  actorKind: "ai-agent",
  actorId: CANONICAL_BOT_PROFILE_ID,
  botProfileId: CANONICAL_BOT_PROFILE_ID,
};

export type TsukuruRoute = "yataverse-loopback" | "local-inprocess";

export interface TsukuruRouteState {
  route: TsukuruRoute;
  fallbackReason: string | null;
}

export interface TsukuruClientBundle {
  client: Client;
  engine: LocalFoundryV2Engine;
  baseUrl: string;
  configuredLoopbackUrl: string | null;
  getRouteState: () => TsukuruRouteState;
  subscribeRoute: (listener: () => void) => () => void;
  clientForRoute: (route: TsukuruRoute) => Client;
  runWithBoundRoute: <T>(
    route: TsukuruRoute,
    fn: (boundClient: Client) => Promise<T>,
  ) => Promise<T>;
}

/** High-consequence commercial commitments stay fail-closed on live loopback until Yataverse/Torihiki/Legal wire is enabled. */
const LIVE_TRADE_MUTATION_ACTIONS = new Set([
  "publish-rfq-inquiry",
  "publishRfqInquiry",
  "award-supplier-quote",
  "awardSupplierQuote",
  "place-purchase-order",
  "placePurchaseOrder",
  "manage-trade-assurance",
  "manageTradeAssurance",
]);

function extractActionNameFromPath(pathname: string): string | null {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[4] === "actions" && parts[5] && parts[6] === "apply") {
    return parts[5];
  }
  return null;
}

function isMutatingActionRequest(method: string, pathname: string, parsedBody: unknown): boolean {
  if (method !== "POST" || !pathname.includes("/actions/")) {
    return false;
  }
  const mode = (parsedBody as { options?: { mode?: string } } | undefined)?.options?.mode;
  return mode !== "VALIDATE_ONLY";
}

function validateHostAuthorizedPrincipal(
  raw: unknown,
): AuthenticatedActorPrincipal | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const candidate = raw as {
    actorKind?: unknown;
    actorId?: unknown;
    botProfileId?: unknown;
  };
  const actorKind =
    typeof candidate.actorKind === "string" ? candidate.actorKind.trim() : "";
  const actorId =
    typeof candidate.actorId === "string" ? candidate.actorId.trim() : "";
  if ((actorKind !== "human" && actorKind !== "ai-agent") || !actorId) {
    return null;
  }
  const botProfileId =
    typeof candidate.botProfileId === "string" && candidate.botProfileId.trim().length > 0
      ? candidate.botProfileId.trim()
      : undefined;
  if (actorKind === "ai-agent") {
    if (botProfileId !== CANONICAL_BOT_PROFILE_ID) {
      return null;
    }
  } else if (botProfileId !== undefined) {
    return null;
  }
  return {
    actorKind,
    actorId,
    botProfileId,
  };
}

function buildLocalInitWithPrincipal(
  input: Parameters<typeof fetch>[0],
  init: RequestInit | undefined,
  principal: AuthenticatedActorPrincipal | undefined,
): RequestInit {
  const reqHeaders = new Headers(input instanceof Request ? input.headers : undefined);
  if (init?.headers) {
    new Headers(init.headers).forEach((value, key) => {
      reqHeaders.set(key, value);
    });
  }
  reqHeaders.delete("X-Tsukuru-Actor-Kind");
  reqHeaders.delete("X-Tsukuru-Actor-Id");
  reqHeaders.delete("X-Tsukuru-Bot-Profile-Id");
  if (principal) {
    reqHeaders.set("X-Tsukuru-Actor-Kind", principal.actorKind);
    reqHeaders.set("X-Tsukuru-Actor-Id", principal.actorId);
    if (principal.botProfileId !== undefined) {
      reqHeaders.set("X-Tsukuru-Bot-Profile-Id", principal.botProfileId);
    }
  }
  return { ...init, headers: reqHeaders };
}

export function createTsukuruOsdkClient(options?: {
  baseUrl?: string;
  loopbackUrl?: string | null;
  ontologyRid?: string;
  engine?: LocalFoundryV2Engine;
  preferTauriBridge?: boolean;
  liveTradeWireEnabled?: boolean;
  principal?: AuthenticatedActorPrincipal;
  onRouteChange?: (state: TsukuruRouteState) => void;
}): TsukuruClientBundle {
  const engine = options?.engine ?? new LocalFoundryV2Engine();
  const rawBaseUrl = options?.baseUrl ?? DEFAULT_TSUKURU_OSDK_URL;
  let allowLoopbackBaseUrl = false;
  if (options?.baseUrl !== undefined) {
    try {
      allowLoopbackBaseUrl = isLoopbackHostname(new URL(options.baseUrl.trim()).hostname);
    } catch {
      allowLoopbackBaseUrl = false;
    }
  }
  const baseUrl = assertSafeYataverseBaseUrl(rawBaseUrl, {
    allowLoopbackHttp: allowLoopbackBaseUrl,
  });
  const configuredLoopbackUrl = resolveExplicitLoopbackUrl(options?.loopbackUrl);
  const ontologyRid = options?.ontologyRid ?? DEFAULT_TSUKURU_ONTOLOGY_RID;
  const localFetch = engine.createFetch();
  const allowDirectInprocessFallback = options?.preferTauriBridge === false;
  const routeListeners = new Set<() => void>();

  let routeState: TsukuruRouteState = {
    route: allowDirectInprocessFallback ? "local-inprocess" : "yataverse-loopback",
    fallbackReason: allowDirectInprocessFallback
      ? "テスト専用インプロセス Foundry v2 (preferTauriBridge=false)"
      : isTauriHostAvailable()
        ? null
        : "Tauri ホストブリッジ未検出 (fail-closed)",
  };

  const updateRoute = (next: TsukuruRouteState) => {
    if (routeState.route !== next.route || routeState.fallbackReason !== next.fallbackReason) {
      routeState = next;
      options?.onRouteChange?.(routeState);
      for (const listener of routeListeners) {
        listener();
      }
    }
  };

  const createFetchForBoundRoute = (boundRoute: TsukuruRoute | null): typeof fetch => {
    return async (input, init) => {
      const useTauri = (options?.preferTauriBridge ?? true) && isTauriHostAvailable();
      const urlStr =
        typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      const url = new URL(urlStr, baseUrl);
      const method = (init?.method ?? "GET").toUpperCase();
      const parsedBody =
        typeof init?.body === "string" && init.body.trim().length > 0
          ? JSON.parse(init.body)
          : undefined;
      const isMutating = isMutatingActionRequest(method, url.pathname, parsedBody);
      const actionName = extractActionNameFromPath(url.pathname);
      const liveWireEnabled = options?.liveTradeWireEnabled ?? false;
      const principal = options?.principal;
      const localInit = buildLocalInitWithPrincipal(input, init, principal);

      if (
        isMutating &&
        (boundRoute === "yataverse-loopback" ||
          (useTauri && boundRoute !== "local-inprocess")) &&
        actionName &&
        LIVE_TRADE_MUTATION_ACTIONS.has(actionName) &&
        !liveWireEnabled
      ) {
        throw new Error(
          `LIVE_TRADE_WIRE_CLOSED: ${actionName} の対外発注・エスクロー接続は Legal / Torihiki / Yataverse 権威契約確定まで fail-closed で閉鎖されています。`,
        );
      }

      if (allowDirectInprocessFallback) {
        if (boundRoute === "yataverse-loopback") {
          throw new Error(
            "ROUTE_UNAVAILABLE_FAIL_CLOSED: yataverse-loopback 接続が利用できないため別経路への書き込みを中止しました。",
          );
        }
        return localFetch(input, localInit);
      }

      if (!useTauri) {
        throw new Error(
          "ROUTE_UNAVAILABLE_FAIL_CLOSED: Tauri ネイティブホストブリッジが利用できないため処理を中止しました（ローカルフォールバック禁止）。",
        );
      }

      if (
        boundRoute === "yataverse-loopback" &&
        routeState.route !== "yataverse-loopback" &&
        routeState.fallbackReason !== null
      ) {
        throw new Error(
          `ROUTE_MISMATCH_FAIL_CLOSED: 現在の接続先 (${routeState.route}) は要求経路 (${boundRoute}) と一致しないため送信前に中止しました (${routeState.fallbackReason})。`,
        );
      }

      // On native Tauri hosts, EVERY route (including bound local-inprocess) MUST traverse
      // Rust host authentication and authorization before any local TS engine delegation.
      try {
        const proxied = await tauriOsdkProxy({
          method,
          path: `${url.pathname}${url.search}`,
          body: parsedBody,
          expectedRoute: boundRoute ?? undefined,
          ...(principal
            ? {
                actorKind: principal.actorKind,
                actorId: principal.actorId,
                ...(principal.botProfileId !== undefined
                  ? { botProfileId: principal.botProfileId }
                  : {}),
              }
            : {}),
        });

        // Fail closed immediately on 5xx (other than authorized 501 local-inprocess delegation)
        // so @osdk/client never retries blocked redirects or unavailable loopback paths, and
        // never falls back to LocalFoundryV2Engine.
        if (proxied.status >= 500 && proxied.status !== 501) {
          const errBody = proxied.body as { errorCode?: string; message?: string } | undefined;
          const code = errBody?.errorCode ?? `HTTP_${proxied.status}`;
          const msg =
            errBody?.message ?? proxied.fallbackReason ?? `Rust host returned HTTP ${proxied.status}`;
          throw new Error(msg.startsWith(code) ? msg : `${code}: ${msg}`);
        }

        // Never fall back to localFetch on 400/403 or any 4xx error from the Rust host.
        if (proxied.status >= 400 && proxied.status !== 501) {
          return new Response(JSON.stringify(proxied.body), {
            status: proxied.status,
            headers: { "Content-Type": "application/json" },
          });
        }

        const actualRoute: TsukuruRoute =
          proxied.route === "yataverse-loopback" ? "yataverse-loopback" : "local-inprocess";

        if (boundRoute && actualRoute !== boundRoute) {
          throw new Error(
            `ROUTE_MISMATCH_FAIL_CLOSED: 事前検証時の接続先 (${boundRoute}) と異なる経路 (${actualRoute}) への変更を拒否しました。`,
          );
        }

        if (
          proxied.status === 501 &&
          actualRoute === "local-inprocess" &&
          boundRoute !== "yataverse-loopback"
        ) {
          const hostAuthorizedPrincipal = validateHostAuthorizedPrincipal(
            proxied.authorizedPrincipal,
          );
          if (!hostAuthorizedPrincipal) {
            return new Response(
              JSON.stringify({
                errorName: "MISSING_ACTOR_PRINCIPAL",
                errorCode: "MISSING_ACTOR_PRINCIPAL",
                message:
                  "MISSING_ACTOR_PRINCIPAL: Rust host did not provide a verified authorizedPrincipal for local-inprocess delegation.",
              }),
              {
                status: 403,
                headers: { "Content-Type": "application/json" },
              },
            );
          }
          if (boundRoute === null) {
            updateRoute({
              route: "local-inprocess",
              fallbackReason:
                proxied.fallbackReason ?? "ループバック未接続のためローカル Foundry v2 を使用",
            });
          }
          const hostAuthorizedInit = buildLocalInitWithPrincipal(
            input,
            init,
            hostAuthorizedPrincipal,
          );
          return localFetch(input, hostAuthorizedInit);
        }

        if (proxied.status < 500) {
          updateRoute({
            route: actualRoute,
            fallbackReason: proxied.fallbackReason ?? null,
          });
        }

        return new Response(JSON.stringify(proxied.body), {
          status: proxied.status,
          headers: { "Content-Type": "application/json" },
        });
      } catch (error) {
        throw error instanceof Error
          ? error
          : new Error(`ROUTE_UNAVAILABLE_FAIL_CLOSED: ${String(error)}`);
      }
    };
  };

  const makeBoundClient = (boundRoute: TsukuruRoute | null): Client =>
    createClient(
      baseUrl,
      ontologyRid,
      async () => "local-host-mediated",
      undefined,
      createFetchForBoundRoute(boundRoute),
    );

  const client = makeBoundClient(null);
  const localBoundClient = makeBoundClient("local-inprocess");
  const loopbackBoundClient = makeBoundClient("yataverse-loopback");

  const clientForRoute = (route: TsukuruRoute): Client =>
    route === "yataverse-loopback" ? loopbackBoundClient : localBoundClient;

  return {
    client,
    engine,
    baseUrl,
    configuredLoopbackUrl,
    getRouteState: () => routeState,
    subscribeRoute: (listener) => {
      routeListeners.add(listener);
      return () => routeListeners.delete(listener);
    },
    clientForRoute,
    runWithBoundRoute: async (route, fn) => {
      return await fn(clientForRoute(route));
    },
  };
}

export function createTsukuruBotClient(
  options?: Omit<NonNullable<Parameters<typeof createTsukuruOsdkClient>[0]>, "principal">,
): TsukuruClientBundle {
  return createTsukuruOsdkClient({
    ...options,
    principal: CANONICAL_BOT_PRINCIPAL,
  });
}
