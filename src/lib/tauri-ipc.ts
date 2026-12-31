export interface TauriOsdkProxyRequest {
  method: string;
  path: string;
  body?: unknown;
  expectedRoute?: string;
  actorKind?: string;
  actorId?: string;
  botProfileId?: string;
}

export interface TauriAuthorizedPrincipal {
  actorKind: string;
  actorId: string;
  botProfileId?: string;
}

export interface TauriOsdkProxyResponse {
  status: number;
  route: string;
  body: unknown;
  fallbackReason?: string | null;
  authorizedPrincipal?: TauriAuthorizedPrincipal | null;
}

export interface TsukuruHostStatusSnapshot {
  appId: string;
  ontologyRid: string;
  loopbackEndpoint: string | null;
  authenticated: boolean;
  objectCounts: Record<string, number>;
  checkedAt: string;
}

interface TauriInternals {
  invoke: <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
}

declare global {
  interface Window {
    __TAURI_INTERNALS__?: TauriInternals;
  }
}

export function isTauriHostAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.__TAURI_INTERNALS__?.invoke === "function";
}

export async function tauriOsdkProxy(
  request: TauriOsdkProxyRequest,
): Promise<TauriOsdkProxyResponse> {
  const invoke = window.__TAURI_INTERNALS__?.invoke;
  if (!invoke) {
    throw new Error("TAURI_HOST_UNAVAILABLE");
  }
  return invoke<TauriOsdkProxyResponse>("tsukuru_osdk_request", { request });
}

export async function tauriHostStatus(): Promise<TsukuruHostStatusSnapshot | null> {
  const invoke = window.__TAURI_INTERNALS__?.invoke;
  if (!invoke) return null;
  return invoke<TsukuruHostStatusSnapshot>("tsukuru_host_status");
}
