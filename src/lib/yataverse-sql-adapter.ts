/**
 * Read-Only Yataverse Ontology SQL Adapter for Tsukuru (`AWAI-5016`).
 *
 * Security & Architecture Invariants:
 * - Pure isomorphic TypeScript: zero `node:*` imports, zero `.sh` / `.mjs`.
 * - Strictly read-only parameterized Ontology SQL (`SELECT` / `WITH` only);
 *   multi-statement `;`, SQL comments (line `--` or block comment markers), DDL/DML mutations,
 *   and non-allowlisted tables fail closed before any network call occurs.
 * - URL safety: HTTPS-only by default, blocks private/link-local/metadata IPs (SSRF),
 *   blocks `*.gftd.*`, ALWAYS blocks reserved non-interference port `8788`
 *   (even when explicit loopback opt-in is enabled), and rejects URL credentials (`ADR-0093`).
 * - Zero silent fallback to fictional `ontology/seed.ts` demo rows.
 * - Provenance invariants on every returned row:
 *   `sourcePlane: "yataverse-ontology-sql"`, `laborProvenance: "unknown"`,
 *   `piiExcluded: true`, `fullTextBytesHeld: 0`, `b2BackedOnly: true`,
 *   `r2Used: false`, `contactAuthority: false`, `proposalOnly: true`.
 */

export const DEFAULT_YATAVERSE_SQL_URL = "https://yataverse.com";
export const RESERVED_NON_INTERFERENCE_PORT = "8788" as const;
export const YATAVERSE_SQL_ONTOLOGY_RID = "ri.ontology.yataverse.ontology.tsukuru";
export const SANCTIONS_PRE_SCREENING_DISCLAIMER =
  "pre-screening signal, not legal advice" as const;

export const DEFAULT_ALLOWED_YATAVERSE_SQL_TABLES: ReadonlySet<string> = new Set([
  "entities",
  "edges",
  "sekai_all_schemes",
  "sekai_hojin_kihon",
  "sekai_shihon_kankei",
  "sekai_zaimu_xbrl",
  "sekai_seisai_shitei",
  "sekai_jpx_meigara",
  "hojin_tooki_jittai",
  "tsukuru_candidates",
  "renkei_er_links",
  "resolved_entity_link",
]);

export type YataverseSqlEndpointKind =
  | "ontology-sql-v2"
  | "ontology-sql-v1"
  | "execute-ontology";

export type YataverseSqlParamValue = string | number | boolean | null;

export type SupplierProvenanceBadge =
  | "demo-seed"
  | "candidate-unverified"
  | "observed-public-registry"
  | "sanctions-review-hit"
  | "unmeasured";

export type YataverseCandidateProvenanceBadge = Exclude<
  SupplierProvenanceBadge,
  "demo-seed"
>;

export type YataverseDataSourceKind =
  | "public-registry-metadata"
  | "candidate-unverified";

export type YataverseSqlErrorCode =
  | "INVALID_YATAVERSE_URL"
  | "URL_CREDENTIALS_FORBIDDEN"
  | "GFTD_HOST_FORBIDDEN"
  | "YATAVERSE_PORT_8788_FORBIDDEN"
  | "SSRF_PRIVATE_HOST_FORBIDDEN"
  | "LOOPBACK_UNREVIEWED_FORBIDDEN"
  | "HTTPS_REQUIRED_FAIL_CLOSED"
  | "EMPTY_SQL_FORBIDDEN"
  | "UNTERMINATED_SQL_STRING"
  | "SQL_COMMENT_INJECTION_FORBIDDEN"
  | "MULTI_STATEMENT_SQL_FORBIDDEN"
  | "MUTATION_SQL_FORBIDDEN"
  | "MISSING_FROM_TABLE"
  | "UNKNOWN_SQL_TABLE_FORBIDDEN"
  | "INVALID_SQL_PARAMETER"
  | "MISSING_SQL_PARAMETER"
  | "ADR0093_SECRET_FORBIDDEN"
  | "INVALID_QUERY_FILTER"
  | "YATAVERSE_NETWORK_ERROR"
  | "YATAVERSE_HTTP_ERROR"
  | "YATAVERSE_SQL_ERROR"
  | "YATAVERSE_INVALID_RESPONSE";

export class YataverseSqlAdapterError extends Error {
  readonly code: YataverseSqlErrorCode | string;
  readonly httpStatus?: number;
  readonly endpoint?: string;
  readonly silentFallbackBlocked = true as const;

  constructor(
    code: YataverseSqlErrorCode | string,
    message: string,
    options?: { httpStatus?: number; endpoint?: string },
  ) {
    super(message.startsWith(`${code}:`) ? message : `${code}: ${message}`);
    this.name = "YataverseSqlAdapterError";
    this.code = code;
    this.httpStatus = options?.httpStatus;
    this.endpoint = options?.endpoint;
  }
}

export interface YataverseRowProvenance {
  readonly sourcePlane: "yataverse-ontology-sql";
  readonly dataSourceKind: YataverseDataSourceKind;
  readonly provenanceBadge: YataverseCandidateProvenanceBadge;
  readonly laborProvenance: "unknown";
  readonly basisCid: string | null;
  readonly sourceDataset: string;
  readonly piiExcluded: true;
  readonly fullTextBytesHeld: 0;
  readonly b2BackedOnly: true;
  readonly r2Used: false;
  readonly contactAuthority: false;
  readonly proposalOnly: true;
}

export interface ValidatedYataverseSql {
  readonly sql: string;
  readonly boundSql: string;
  readonly tablesReferenced: string[];
  readonly sanitizedParams: Record<string, YataverseSqlParamValue>;
}

export interface YataverseSqlQueryRequest {
  readonly sql: string;
  readonly params?: Record<string, YataverseSqlParamValue>;
  readonly endpoint?: YataverseSqlEndpointKind;
  readonly packCids?: readonly string[];
  readonly columns?: readonly string[];
  readonly maxRows?: number;
}

export interface YataverseSqlQueryResult {
  readonly ok: true;
  readonly readOnlyVerified: true;
  readonly endpoint: YataverseSqlEndpointKind;
  readonly routePath: string;
  readonly baseUrl: string;
  readonly sql: string;
  readonly boundSql: string;
  readonly tablesReferenced: string[];
  readonly columns: string[];
  readonly rows: Array<Record<string, unknown>>;
  readonly rowCount: number;
  readonly latencyMs: number;
}

export interface YataverseSqlAdapterOptions {
  readonly baseUrl?: string;
  readonly endpoint?: YataverseSqlEndpointKind;
  readonly allowLoopbackHttp?: boolean;
  readonly fetchImpl?: typeof fetch;
  readonly ontologyRid?: string;
  readonly allowedTables?: ReadonlySet<string>;
}

export interface GlobalManufacturerCandidateFilter {
  readonly countryIso2?: string;
  readonly isicPrefix?: string;
  readonly searchTerm?: string;
  readonly domains?: readonly string[];
  readonly limit?: number;
}

export interface GlobalManufacturerCandidateRow {
  readonly eid: string;
  readonly legalName: string;
  readonly countryIso2: string | null;
  readonly isicCode: string | null;
  readonly externalId: string | null;
  readonly leiCode: string | null;
  readonly entityClass: string;
  readonly relPath: string | null;
  readonly txEpoch: string | null;
  readonly sanctionsReviewHit: boolean;
  readonly onboarded: false;
  readonly provenance: YataverseRowProvenance;
}

export interface GlobalManufacturerCandidateResult {
  readonly ok: true;
  readonly sourcePlane: "yataverse-ontology-sql";
  readonly baseUrl: string;
  readonly endpoint: YataverseSqlEndpointKind;
  readonly boundSql: string;
  readonly queryResult: YataverseSqlQueryResult;
  readonly rows: GlobalManufacturerCandidateRow[];
  readonly rowCount: number;
}

export interface GleifEntityLookupFilter {
  readonly lei?: string;
  readonly legalName?: string;
  readonly countryIso2?: string;
  readonly limit?: number;
}

export interface GleifEntityLookupRow {
  readonly eid: string;
  readonly lei: string | null;
  readonly jcn: string | null;
  readonly cik: string | null;
  readonly legalName: string;
  readonly countryIso2: string | null;
  readonly entityStatus: string | null;
  readonly parentKey: string | null;
  readonly provenance: YataverseRowProvenance;
}

export interface GleifEntityLookupResult {
  readonly ok: true;
  readonly sourcePlane: "yataverse-ontology-sql";
  readonly baseUrl: string;
  readonly endpoint: YataverseSqlEndpointKind;
  readonly boundSql: string;
  readonly queryResult: YataverseSqlQueryResult;
  readonly rows: GleifEntityLookupRow[];
  readonly rowCount: number;
}

export interface SanctionsScreeningPreviewFilter {
  readonly legalName?: string;
  readonly lei?: string;
  readonly countryIso2?: string;
  readonly limit?: number;
}

export interface SanctionsScreeningHitRow {
  readonly eid: string;
  readonly entityName: string;
  readonly externalId: string | null;
  readonly countryIso2: string | null;
  readonly listSource: string | null;
  readonly relPath: string | null;
  readonly txEpoch: string | null;
  readonly disclaimer: typeof SANCTIONS_PRE_SCREENING_DISCLAIMER;
  readonly provenance: YataverseRowProvenance;
}

export interface SanctionsScreeningPreviewResult {
  readonly ok: true;
  readonly sourcePlane: "yataverse-ontology-sql";
  readonly baseUrl: string;
  readonly endpoint: YataverseSqlEndpointKind;
  readonly boundSql: string;
  readonly queryResult: YataverseSqlQueryResult;
  readonly disclaimer: typeof SANCTIONS_PRE_SCREENING_DISCLAIMER;
  readonly legalAdvice: false;
  readonly hitCount: number;
  readonly hasReviewHit: boolean;
  readonly status: "sanctions-review-hit" | "no-hit-in-indexed-public-lists";
  readonly rows: SanctionsScreeningHitRow[];
}

const FORBIDDEN_SQL_KEYWORDS_RE =
  /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|ATTACH|DETACH|PRAGMA|REPLACE|TRUNCATE|GRANT|REVOKE|VACUUM|COPY|EXEC|EXECUTE|MERGE|CALL|LOAD_EXTENSION|INTO\s+OUTFILE|INTO\s+DUMPFILE)\b/i;

const FORBIDDEN_SECRET_KEYS = new Set([
  "secret",
  "secretvalue",
  "token",
  "accesstoken",
  "refreshtoken",
  "bearertoken",
  "idtoken",
  "apikey",
  "password",
  "passphrase",
  "privatekey",
  "rawsecret",
  "cookie",
  "cookies",
  "rawcookie",
  "rawcookies",
  "sessioncookie",
  "sessiontoken",
  "authorization",
  "authheader",
  "credential",
  "credentials",
]);

const SECRET_TEXT_PATTERNS: ReadonlyArray<{ readonly id: string; readonly re: RegExp }> = [
  { id: "pem-private-key", re: /-----BEGIN\s+[A-Z0-9 ]*PRIVATE KEY-----/ },
  { id: "api-key-sk", re: /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{12,}\b/ },
  { id: "github-pat", re: /\b(?:ghp|gho|ghu|ghs)_[A-Za-z0-9]{16,}\b|\bgithub_pat_[A-Za-z0-9_]{16,}\b/ },
  { id: "linear-api-key", re: /\blin_api_[A-Za-z0-9]{12,}\b/ },
  { id: "cloudflare-token", re: /\bcf_[A-Za-z0-9_-]{12,}\b/ },
  { id: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
];

const METADATA_HOSTNAMES = new Set([
  "metadata.google.internal",
  "metadata.goog",
  "instance-data",
  "metadata.azure.internal",
]);

const DEFAULT_CANDIDATE_DOMAINS = [
  "tsukuru-candidates",
  "wave10",
  "wave9",
  "renkei-er",
] as const;

const COUNTRY_ISO2_RE = /^[A-Z]{2}$/;
const ISIC_PREFIX_RE = /^\d{2,4}$/;
const LEI_RE = /^[0-9A-Z]{20}$/;
const PARAM_NAME_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const DOMAIN_TOKEN_RE = /^[a-z0-9][a-z0-9_:-]{0,63}$/i;

function normalizeHostname(hostname: string): string {
  return hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
}

function detectSecretPatternInText(text: string): string | null {
  if (!text) return null;
  for (const spec of SECRET_TEXT_PATTERNS) {
    if (spec.re.test(text)) {
      return spec.id;
    }
  }
  return null;
}

function findForbiddenSecretKey(params: Record<string, unknown>): string | null {
  for (const key of Object.keys(params)) {
    const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (FORBIDDEN_SECRET_KEYS.has(normalized)) {
      return key;
    }
  }
  return null;
}

export function isLoopbackHostname(hostname: string): boolean {
  const lower = normalizeHostname(hostname);
  return (
    lower === "localhost" ||
    lower.endsWith(".localhost") ||
    lower === "127.0.0.1" ||
    /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(lower) ||
    lower === "::1" ||
    lower === "0.0.0.0" ||
    lower === "::"
  );
}

export function isPrivateOrMetadataHost(hostname: string): boolean {
  const lower = normalizeHostname(hostname);
  if (METADATA_HOSTNAMES.has(lower)) {
    return true;
  }
  if (
    /^10\./.test(lower) ||
    /^169\.254\./.test(lower) ||
    /^192\.168\./.test(lower) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(lower) ||
    /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(lower) ||
    /^0\./.test(lower)
  ) {
    return true;
  }
  if (
    /^f[cd][0-9a-f]{0,2}:/i.test(lower) ||
    /^fe[89ab][0-9a-f]:/i.test(lower) ||
    /^::ffff:/i.test(lower)
  ) {
    return true;
  }
  return false;
}

export function assertSafeYataverseBaseUrl(
  rawUrl: string,
  options?: { allowLoopbackHttp?: boolean },
): string {
  const cleaned = String(rawUrl ?? "").trim().replace(/\/+$/, "");
  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    throw new YataverseSqlAdapterError(
      "INVALID_YATAVERSE_URL",
      `Invalid Yataverse base URL '${rawUrl}'.`,
    );
  }

  if (parsed.username || parsed.password) {
    throw new YataverseSqlAdapterError(
      "URL_CREDENTIALS_FORBIDDEN",
      "Credentials embedded in URL are forbidden (ADR-0093).",
    );
  }

  const host = normalizeHostname(parsed.hostname);
  if (!host) {
    throw new YataverseSqlAdapterError(
      "INVALID_YATAVERSE_URL",
      `Missing hostname in Yataverse base URL '${rawUrl}'.`,
    );
  }

  if (
    host === "gftd.co.jp" ||
    host.endsWith(".gftd.co.jp") ||
    host.includes(".gftd.")
  ) {
    throw new YataverseSqlAdapterError(
      "GFTD_HOST_FORBIDDEN",
      `Host '${host}' is excluded by scope policy (JUN-1836).`,
    );
  }

  if (parsed.port === RESERVED_NON_INTERFERENCE_PORT) {
    throw new YataverseSqlAdapterError(
      "YATAVERSE_PORT_8788_FORBIDDEN",
      "Port 8788 is reserved for local Yataverse OSDK server isolation and must never be targeted (ADR-0038).",
    );
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new YataverseSqlAdapterError(
      "INVALID_YATAVERSE_URL",
      `Unsupported URL protocol '${parsed.protocol}'.`,
    );
  }

  if (isLoopbackHostname(host)) {
    if (options?.allowLoopbackHttp !== true) {
      throw new YataverseSqlAdapterError(
        "LOOPBACK_UNREVIEWED_FORBIDDEN",
        `Loopback target '${cleaned}' requires explicit loopback opt-in.`,
      );
    }
    return cleaned;
  }

  if (isPrivateOrMetadataHost(host)) {
    throw new YataverseSqlAdapterError(
      "SSRF_PRIVATE_HOST_FORBIDDEN",
      `Private, link-local, or metadata host '${host}' blocked fail-closed.`,
    );
  }

  if (parsed.protocol !== "https:") {
    throw new YataverseSqlAdapterError(
      "HTTPS_REQUIRED_FAIL_CLOSED",
      `Non-HTTPS target '${cleaned}' blocked fail-closed (ADR-2608130100).`,
    );
  }

  return cleaned;
}

export function resolveYataverseSqlBaseUrl(overrideUrl?: string): string {
  if (overrideUrl && overrideUrl.trim().length > 0) {
    return assertSafeYataverseBaseUrl(overrideUrl.trim());
  }
  const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const fromEnv = viteEnv?.VITE_YATAVERSE_BASE_URL;
  if (typeof fromEnv === "string" && fromEnv.trim().length > 0) {
    return assertSafeYataverseBaseUrl(fromEnv.trim());
  }
  return assertSafeYataverseBaseUrl(DEFAULT_YATAVERSE_SQL_URL);
}

function scanSqlOutsideStrings(sql: string): { masked: string; hasComment: boolean } {
  let masked = "";
  let inSingle = false;
  let inDouble = false;
  let hasComment = false;

  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i]!;
    const next = sql[i + 1];

    if (inSingle) {
      masked += " ";
      if (ch === "'" && next === "'") {
        masked += " ";
        i += 1;
        continue;
      }
      if (ch === "'") inSingle = false;
      continue;
    }

    if (inDouble) {
      masked += " ";
      if (ch === '"' && next === '"') {
        masked += " ";
        i += 1;
        continue;
      }
      if (ch === '"') inDouble = false;
      continue;
    }

    if (ch === "-" && next === "-") {
      hasComment = true;
      masked += "--";
      i += 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      hasComment = true;
      masked += "/*";
      i += 1;
      continue;
    }
    if (ch === "*" && next === "/") {
      hasComment = true;
      masked += "*/";
      i += 1;
      continue;
    }

    if (ch === "'") {
      inSingle = true;
      masked += " ";
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      masked += " ";
      continue;
    }

    masked += ch;
  }

  if (inSingle || inDouble) {
    throw new YataverseSqlAdapterError(
      "UNTERMINATED_SQL_STRING",
      "Unterminated string or identifier literal in Ontology SQL.",
    );
  }

  return { masked, hasComment };
}

function validateSqlParams(
  params?: Record<string, YataverseSqlParamValue>,
): Record<string, YataverseSqlParamValue> {
  if (!params) return {};
  const forbiddenKey = findForbiddenSecretKey(params);
  if (forbiddenKey) {
    throw new YataverseSqlAdapterError(
      "ADR0093_SECRET_FORBIDDEN",
      `Forbidden secret parameter key '${forbiddenKey}' rejected fail-closed.`,
    );
  }

  const sanitized: Record<string, YataverseSqlParamValue> = {};
  for (const [key, value] of Object.entries(params)) {
    if (!PARAM_NAME_RE.test(key)) {
      throw new YataverseSqlAdapterError(
        "INVALID_SQL_PARAMETER",
        `Invalid SQL parameter name '${key}'.`,
      );
    }
    if (value === null) {
      sanitized[key] = null;
      continue;
    }
    if (typeof value === "string") {
      if (value.includes("\0")) {
        throw new YataverseSqlAdapterError(
          "INVALID_SQL_PARAMETER",
          `SQL string parameter '${key}' must not contain NUL bytes.`,
        );
      }
      const secretId = detectSecretPatternInText(value);
      if (secretId) {
        throw new YataverseSqlAdapterError(
          "ADR0093_SECRET_FORBIDDEN",
          `Secret material (${secretId}) is forbidden in Ontology SQL parameters.`,
        );
      }
      sanitized[key] = value;
      continue;
    }
    if (typeof value === "number") {
      if (!Number.isFinite(value)) {
        throw new YataverseSqlAdapterError(
          "INVALID_SQL_PARAMETER",
          `SQL numeric parameter '${key}' must be finite.`,
        );
      }
      sanitized[key] = value;
      continue;
    }
    if (typeof value === "boolean") {
      sanitized[key] = value;
      continue;
    }
    throw new YataverseSqlAdapterError(
      "INVALID_SQL_PARAMETER",
      `Unsupported SQL parameter type for '${key}'.`,
    );
  }
  return sanitized;
}

function formatSqlLiteral(value: YataverseSqlParamValue): string {
  if (value === null) return "NULL";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") return String(value);
  return `'${value.replaceAll("'", "''")}'`;
}

function bindNamedSqlParameters(
  sql: string,
  params: Record<string, YataverseSqlParamValue>,
): string {
  let out = "";
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i]!;
    const next = sql[i + 1];

    if (inSingle) {
      out += ch;
      if (ch === "'" && next === "'") {
        out += next;
        i += 1;
        continue;
      }
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      out += ch;
      if (ch === '"' && next === '"') {
        out += next;
        i += 1;
        continue;
      }
      if (ch === '"') inDouble = false;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      out += ch;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      out += ch;
      continue;
    }

    if (ch === ":" && next === ":") {
      out += "::";
      i += 1;
      continue;
    }

    if (ch === ":" && next && /[A-Za-z_]/.test(next)) {
      let end = i + 1;
      while (end < sql.length && /[A-Za-z0-9_]/.test(sql[end]!)) {
        end += 1;
      }
      const paramName = sql.slice(i + 1, end);
      if (!Object.prototype.hasOwnProperty.call(params, paramName)) {
        throw new YataverseSqlAdapterError(
          "MISSING_SQL_PARAMETER",
          `Missing value for SQL parameter ':${paramName}'.`,
        );
      }
      out += formatSqlLiteral(params[paramName]!);
      i = end - 1;
      continue;
    }

    out += ch;
  }

  return out;
}

function extractCteAndTableRefs(maskedSql: string): {
  cteNames: Set<string>;
  tableNames: string[];
} {
  const cteNames = new Set<string>();
  const cteRe = /(?:^WITH|,)\s*([A-Za-z_][A-Za-z0-9_]*)\s+AS\s*\(/gi;
  let cteMatch: RegExpExecArray | null;
  while ((cteMatch = cteRe.exec(maskedSql)) !== null) {
    if (cteMatch[1]) cteNames.add(cteMatch[1].toLowerCase());
  }

  const tableNames: string[] = [];
  const tableRe = /\b(?:FROM|JOIN)\s+([A-Za-z_][A-Za-z0-9_.]*)/gi;
  let tableMatch: RegExpExecArray | null;
  while ((tableMatch = tableRe.exec(maskedSql)) !== null) {
    if (tableMatch[1]) {
      tableNames.push(tableMatch[1]);
    }
  }
  return { cteNames, tableNames };
}

export function validateAndBindYataverseSql(
  rawSql: string,
  params?: Record<string, YataverseSqlParamValue>,
  allowedTables: ReadonlySet<string> = DEFAULT_ALLOWED_YATAVERSE_SQL_TABLES,
): ValidatedYataverseSql {
  const sanitizedParams = validateSqlParams(params);
  const trimmed = String(rawSql ?? "").trim();
  if (!trimmed) {
    throw new YataverseSqlAdapterError(
      "EMPTY_SQL_FORBIDDEN",
      "Ontology SQL must be a non-empty read-only SELECT or WITH query.",
    );
  }

  const secretId = detectSecretPatternInText(trimmed);
  if (secretId) {
    throw new YataverseSqlAdapterError(
      "ADR0093_SECRET_FORBIDDEN",
      `Secret pattern (${secretId}) is forbidden inside SQL text.`,
    );
  }

  const { masked, hasComment } = scanSqlOutsideStrings(trimmed);
  if (hasComment) {
    throw new YataverseSqlAdapterError(
      "SQL_COMMENT_INJECTION_FORBIDDEN",
      "SQL comments (-- or /* */) are forbidden fail-closed.",
    );
  }
  if (masked.includes(";")) {
    throw new YataverseSqlAdapterError(
      "MULTI_STATEMENT_SQL_FORBIDDEN",
      "Statement separators (;) and multi-statement SQL queries are forbidden fail-closed.",
    );
  }
  if (!/^(SELECT|WITH)\s+/i.test(masked.trim()) || FORBIDDEN_SQL_KEYWORDS_RE.test(masked)) {
    throw new YataverseSqlAdapterError(
      "MUTATION_SQL_FORBIDDEN",
      "Ontology SQL permits strictly read-only SELECT/WITH queries only.",
    );
  }

  const { cteNames, tableNames } = extractCteAndTableRefs(masked);
  if (tableNames.length === 0) {
    throw new YataverseSqlAdapterError(
      "MISSING_FROM_TABLE",
      "Ontology SQL must reference at least one allowlisted FROM table.",
    );
  }

  for (const tbl of tableNames) {
    const normalized = tbl.toLowerCase();
    if (cteNames.has(normalized)) continue;
    if (!allowedTables.has(normalized)) {
      throw new YataverseSqlAdapterError(
        "UNKNOWN_SQL_TABLE_FORBIDDEN",
        `Table '${tbl}' is not in the allowlisted Yataverse Ontology table catalog.`,
      );
    }
  }

  const boundSql = bindNamedSqlParameters(trimmed, sanitizedParams);
  return {
    sql: trimmed,
    boundSql,
    tablesReferenced: tableNames,
    sanitizedParams,
  };
}

function normalizeLimit(rawLimit?: number): number {
  if (rawLimit === undefined) return 25;
  if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 200) {
    throw new YataverseSqlAdapterError(
      "INVALID_QUERY_FILTER",
      `Query limit must be an integer between 1 and 200, got '${String(rawLimit)}'.`,
    );
  }
  return rawLimit;
}

function normalizeCountryIso2(raw?: string): string | undefined {
  if (raw === undefined) return undefined;
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed) return undefined;
  if (!COUNTRY_ISO2_RE.test(trimmed)) {
    throw new YataverseSqlAdapterError(
      "INVALID_QUERY_FILTER",
      `countryIso2 must be ISO 3166-1 alpha-2 (e.g. JP, DE, US), got '${raw}'.`,
    );
  }
  return trimmed;
}

function normalizeIsicPrefix(raw?: string): string | undefined {
  if (raw === undefined) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (!ISIC_PREFIX_RE.test(trimmed)) {
    throw new YataverseSqlAdapterError(
      "INVALID_QUERY_FILTER",
      `isicPrefix must be 2 to 4 digits, got '${raw}'.`,
    );
  }
  return trimmed;
}

function normalizeLei(raw?: string): string | undefined {
  if (raw === undefined) return undefined;
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed) return undefined;
  if (!LEI_RE.test(trimmed)) {
    throw new YataverseSqlAdapterError(
      "INVALID_QUERY_FILTER",
      `LEI must be exactly 20 uppercase alphanumeric characters, got '${raw}'.`,
    );
  }
  return trimmed;
}

function nonEmptyString(val: unknown): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function extractBasisCid(row: Record<string, unknown>): string | null {
  return (
    nonEmptyString(row.source_cid) ??
    nonEmptyString(row.basis_cid) ??
    nonEmptyString(row.basisCid) ??
    nonEmptyString(row.provenance_cid)
  );
}

function extractLeiFromRow(row: Record<string, unknown>): string | null {
  const direct = nonEmptyString(row.lei) ?? nonEmptyString(row.lei_code);
  if (direct && direct !== "NONE") return direct;
  const externalId = nonEmptyString(row.external_id) ?? nonEmptyString(row.entity_key);
  if (externalId?.toLowerCase().startsWith("lei:")) {
    return externalId.slice(4).trim().toUpperCase() || null;
  }
  return null;
}

function extractIsicFromRow(row: Record<string, unknown>): string | null {
  const direct =
    nonEmptyString(row.isic_code) ??
    nonEmptyString(row.isicCode) ??
    nonEmptyString(row.cofog_code);
  if (direct) return direct;
  const relPath = nonEmptyString(row.rel_path);
  if (relPath) {
    const match = /isic[:/](\d{2,4})/i.exec(relPath);
    if (match?.[1]) return match[1];
  }
  return null;
}

function rowHasSanctionsReviewHit(row: Record<string, unknown>): boolean {
  if (row.sanctions_review_hit === true || row.sanctionsHit === true) {
    return true;
  }
  const status = nonEmptyString(row.sanctions_status)?.toLowerCase();
  if (status === "review-hit" || status === "blocked" || status === "hit") {
    return true;
  }
  const cls = nonEmptyString(row.class);
  return cls === ":sekai-hojin/SekaiSeisaiShitei";
}

function buildRowProvenance(input: {
  dataSourceKind: YataverseDataSourceKind;
  provenanceBadge: YataverseCandidateProvenanceBadge;
  basisCid: string | null;
  sourceDataset: string;
}): YataverseRowProvenance {
  return {
    sourcePlane: "yataverse-ontology-sql",
    dataSourceKind: input.dataSourceKind,
    provenanceBadge: input.provenanceBadge,
    laborProvenance: "unknown",
    basisCid: input.basisCid,
    sourceDataset: input.sourceDataset,
    piiExcluded: true,
    fullTextBytesHeld: 0,
    b2BackedOnly: true,
    r2Used: false,
    contactAuthority: false,
    proposalOnly: true,
  };
}

function routePathForEndpoint(endpoint: YataverseSqlEndpointKind): string {
  if (endpoint === "ontology-sql-v1") return "/ontology/sql";
  if (endpoint === "execute-ontology") return "/api/v2/sqlQueries/executeOntology";
  return "/ontology/v2/sql";
}

function resolveNowMs(): number {
  return typeof performance !== "undefined" && typeof performance.now === "function"
    ? performance.now()
    : Date.now();
}

export class YataverseSqlAdapter {
  readonly baseUrl: string;
  readonly endpoint: YataverseSqlEndpointKind;
  readonly ontologyRid: string;
  readonly allowedTables: ReadonlySet<string>;
  private readonly fetchImpl: typeof fetch;

  constructor(options?: YataverseSqlAdapterOptions) {
    const rawBaseUrl = options?.baseUrl;
    this.baseUrl =
      rawBaseUrl !== undefined
        ? assertSafeYataverseBaseUrl(rawBaseUrl, {
            allowLoopbackHttp: options?.allowLoopbackHttp,
          })
        : resolveYataverseSqlBaseUrl();
    this.endpoint = options?.endpoint ?? "ontology-sql-v2";
    this.ontologyRid = options?.ontologyRid ?? YATAVERSE_SQL_ONTOLOGY_RID;
    this.allowedTables = options?.allowedTables ?? DEFAULT_ALLOWED_YATAVERSE_SQL_TABLES;
    this.fetchImpl = options?.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  async executeReadOnlySql(req: YataverseSqlQueryRequest): Promise<YataverseSqlQueryResult> {
    const started = resolveNowMs();
    const endpoint = req.endpoint ?? this.endpoint;
    const routePath = routePathForEndpoint(endpoint);
    const validated = validateAndBindYataverseSql(req.sql, req.params, this.allowedTables);
    const fullUrl = `${this.baseUrl}${routePath}`;

    const payload: Record<string, unknown> =
      endpoint === "execute-ontology"
        ? {
            query: validated.sql,
            boundQuery: validated.boundSql,
            parameters: validated.sanitizedParams,
            ontologyRid: this.ontologyRid,
            maxRows: req.maxRows ?? 200,
          }
        : endpoint === "ontology-sql-v1"
          ? {
              query: validated.sql,
              boundQuery: validated.boundSql,
              parameters: validated.sanitizedParams,
            }
          : {
              sql: validated.sql,
              boundSql: validated.boundSql,
              parameters: validated.sanitizedParams,
              ...(req.packCids ? { packCids: req.packCids } : {}),
              ...(req.columns ? { columns: req.columns } : {}),
            };

    let response: Response;
    try {
      response = await this.fetchImpl(fullUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new YataverseSqlAdapterError(
        "YATAVERSE_NETWORK_ERROR",
        `Read-only Yataverse SQL request to ${routePath} failed (silent fallback to demo-seed disabled): ${msg}`,
        { endpoint: routePath },
      );
    }

    let rawText = "";
    try {
      rawText = await response.text();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new YataverseSqlAdapterError(
        "YATAVERSE_INVALID_RESPONSE",
        `Failed to read Yataverse SQL response body from ${routePath}: ${msg}`,
        { httpStatus: response.status, endpoint: routePath },
      );
    }

    let parsed: Record<string, unknown> | null = null;
    if (rawText.trim().length > 0) {
      try {
        const value: unknown = JSON.parse(rawText);
        if (value && typeof value === "object" && !Array.isArray(value)) {
          parsed = value as Record<string, unknown>;
        }
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const serverCode = parsed ? nonEmptyString(parsed.errorCode) : null;
      const serverMsg = parsed
        ? nonEmptyString(parsed.message) ?? nonEmptyString(parsed.error)
        : null;
      throw new YataverseSqlAdapterError(
        "YATAVERSE_HTTP_ERROR",
        serverMsg
          ? `HTTP ${response.status} on ${routePath} (${serverCode ?? "error"}): ${serverMsg} (silent fallback disabled)`
          : `HTTP ${response.status} on ${routePath} (silent fallback to demo-seed disabled)`,
        { httpStatus: response.status, endpoint: routePath },
      );
    }

    if (!parsed) {
      throw new YataverseSqlAdapterError(
        "YATAVERSE_INVALID_RESPONSE",
        `Yataverse SQL endpoint ${routePath} returned non-JSON response.`,
        { httpStatus: response.status, endpoint: routePath },
      );
    }

    if (parsed.ok === false || typeof parsed.errorCode === "string") {
      throw new YataverseSqlAdapterError(
        nonEmptyString(parsed.errorCode) ?? "YATAVERSE_SQL_ERROR",
        nonEmptyString(parsed.message) ??
          nonEmptyString(parsed.error) ??
          `Yataverse SQL query failed on ${routePath}.`,
        { httpStatus: response.status, endpoint: routePath },
      );
    }

    const rawRows = Array.isArray(parsed.rows)
      ? parsed.rows
      : Array.isArray(parsed.data)
        ? parsed.data
        : null;
    if (!rawRows) {
      throw new YataverseSqlAdapterError(
        "YATAVERSE_INVALID_RESPONSE",
        `Yataverse SQL endpoint ${routePath} response missing rows/data array.`,
        { httpStatus: response.status, endpoint: routePath },
      );
    }

    const rows = rawRows.filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object" && !Array.isArray(item),
    );
    const columns = Array.isArray(parsed.columns)
      ? parsed.columns.map(String)
      : rows[0]
        ? Object.keys(rows[0])
        : [];

    return {
      ok: true,
      readOnlyVerified: true,
      endpoint,
      routePath,
      baseUrl: this.baseUrl,
      sql: validated.sql,
      boundSql: validated.boundSql,
      tablesReferenced: validated.tablesReferenced,
      columns,
      rows,
      rowCount: typeof parsed.rowCount === "number" ? parsed.rowCount : rows.length,
      latencyMs: Math.max(0, Math.round(resolveNowMs() - started)),
    };
  }

  async queryGlobalManufacturerCandidates(
    filter: GlobalManufacturerCandidateFilter = {},
  ): Promise<GlobalManufacturerCandidateResult> {
    const countryIso2 = normalizeCountryIso2(filter.countryIso2);
    const isicPrefix = normalizeIsicPrefix(filter.isicPrefix);
    const searchTerm = filter.searchTerm?.trim();
    const limit = normalizeLimit(filter.limit);
    const requestedDomains =
      filter.domains && filter.domains.length > 0
        ? filter.domains.map((d) => d.trim())
        : [...DEFAULT_CANDIDATE_DOMAINS];

    for (const d of requestedDomains) {
      if (!DOMAIN_TOKEN_RE.test(d)) {
        throw new YataverseSqlAdapterError(
          "INVALID_QUERY_FILTER",
          `Invalid domain filter token '${d}'.`,
        );
      }
    }

    const params: Record<string, YataverseSqlParamValue> = { limit };
    const domainPlaceholders = requestedDomains.map((d, idx) => {
      const key = `domain_${idx}`;
      params[key] = d;
      return `:${key}`;
    });

    const whereClauses: string[] = [
      `domain IN (${domainPlaceholders.join(", ")})`,
      "class IN (':tsukuru/CandidateManufacturer', ':sekai-hojin/SekaiHojinKihon', ':hojin/HojinTookiJittai', ':renkei-er/ResolvedEntityLink')",
    ];

    if (countryIso2) {
      params.country_iso2 = countryIso2;
      whereClauses.push("country_iso2 = :country_iso2");
    }
    if (isicPrefix) {
      params.isic_pattern = `%${isicPrefix}%`;
      whereClauses.push("rel_path LIKE :isic_pattern");
    }
    if (searchTerm) {
      params.search_pattern = `%${searchTerm}%`;
      whereClauses.push("name LIKE :search_pattern");
    }

    const sql = [
      "SELECT eid, class, domain, name, country_iso2, external_id, rel_path, source_cid, tx_epoch",
      "FROM entities",
      `WHERE ${whereClauses.join(" AND ")}`,
      "ORDER BY tx_epoch DESC, eid ASC",
      "LIMIT :limit",
    ].join(" ");

    const queryResult = await this.executeReadOnlySql({ sql, params, maxRows: limit });
    const rows: GlobalManufacturerCandidateRow[] = queryResult.rows.map((row, idx) => {
      const domain = nonEmptyString(row.domain) ?? "unmeasured";
      const entityClass = nonEmptyString(row.class) ?? "unknown";
      const basisCid = extractBasisCid(row);
      const sanctionsReviewHit = rowHasSanctionsReviewHit(row);

      let dataSourceKind: YataverseDataSourceKind;
      let provenanceBadge: YataverseCandidateProvenanceBadge;
      if (sanctionsReviewHit) {
        dataSourceKind =
          domain === "tsukuru-candidates"
            ? "candidate-unverified"
            : "public-registry-metadata";
        provenanceBadge = "sanctions-review-hit";
      } else if (domain === "tsukuru-candidates") {
        dataSourceKind = "candidate-unverified";
        provenanceBadge = "candidate-unverified";
      } else if (
        (domain === "wave10" || domain === "wave9" || domain === "renkei-er") &&
        basisCid !== null
      ) {
        dataSourceKind = "public-registry-metadata";
        provenanceBadge = "observed-public-registry";
      } else {
        dataSourceKind = "candidate-unverified";
        provenanceBadge = "unmeasured";
      }

      return {
        eid: nonEmptyString(row.eid) ?? `row:${idx}`,
        legalName: nonEmptyString(row.name) ?? "unmeasured",
        countryIso2: nonEmptyString(row.country_iso2),
        isicCode: extractIsicFromRow(row),
        externalId: nonEmptyString(row.external_id),
        leiCode: extractLeiFromRow(row),
        entityClass,
        relPath: nonEmptyString(row.rel_path),
        txEpoch: nonEmptyString(row.tx_epoch),
        sanctionsReviewHit,
        onboarded: false,
        provenance: buildRowProvenance({
          dataSourceKind,
          provenanceBadge,
          basisCid,
          sourceDataset: domain,
        }),
      };
    });

    return {
      ok: true,
      sourcePlane: "yataverse-ontology-sql",
      baseUrl: this.baseUrl,
      endpoint: queryResult.endpoint,
      boundSql: queryResult.boundSql,
      queryResult,
      rows,
      rowCount: rows.length,
    };
  }

  async queryGleifEntityLookup(
    filter: GleifEntityLookupFilter,
  ): Promise<GleifEntityLookupResult> {
    const lei = normalizeLei(filter.lei);
    const legalName = filter.legalName?.trim();
    const countryIso2 = normalizeCountryIso2(filter.countryIso2);
    const limit = normalizeLimit(filter.limit);

    if (!lei && !legalName) {
      throw new YataverseSqlAdapterError(
        "INVALID_QUERY_FILTER",
        "queryGleifEntityLookup requires either lei (20 chars) or legalName.",
      );
    }

    const params: Record<string, YataverseSqlParamValue> = {
      domain: "wave10",
      limit,
    };
    const whereClauses: string[] = [
      "domain = :domain",
      "class = ':sekai-hojin/SekaiHojinKihon'",
    ];

    if (lei) {
      params.lei_key = `lei:${lei}`;
      whereClauses.push("external_id = :lei_key");
    }
    if (legalName) {
      params.name_pattern = `%${legalName}%`;
      whereClauses.push("name LIKE :name_pattern");
    }
    if (countryIso2) {
      params.country_iso2 = countryIso2;
      whereClauses.push("country_iso2 = :country_iso2");
    }

    const sql = [
      "SELECT eid, class, domain, name, country_iso2, external_id, parent_key, rel_path, source_cid, tx_epoch",
      "FROM entities",
      `WHERE ${whereClauses.join(" AND ")}`,
      "ORDER BY eid ASC",
      "LIMIT :limit",
    ].join(" ");

    const queryResult = await this.executeReadOnlySql({ sql, params, maxRows: limit });
    const rows: GleifEntityLookupRow[] = queryResult.rows.map((row, idx) => {
      const basisCid = extractBasisCid(row);
      const domain = nonEmptyString(row.domain) ?? "wave10";
      return {
        eid: nonEmptyString(row.eid) ?? `gleif:${idx}`,
        lei: extractLeiFromRow(row),
        jcn: nonEmptyString(row.jcn),
        cik: nonEmptyString(row.cik),
        legalName: nonEmptyString(row.name) ?? "unmeasured",
        countryIso2: nonEmptyString(row.country_iso2),
        entityStatus: nonEmptyString(row.entity_status),
        parentKey: nonEmptyString(row.parent_key),
        provenance: buildRowProvenance({
          dataSourceKind: "public-registry-metadata",
          provenanceBadge: basisCid ? "observed-public-registry" : "unmeasured",
          basisCid,
          sourceDataset: domain,
        }),
      };
    });

    return {
      ok: true,
      sourcePlane: "yataverse-ontology-sql",
      baseUrl: this.baseUrl,
      endpoint: queryResult.endpoint,
      boundSql: queryResult.boundSql,
      queryResult,
      rows,
      rowCount: rows.length,
    };
  }

  async querySanctionsScreeningPreview(
    filter: SanctionsScreeningPreviewFilter,
  ): Promise<SanctionsScreeningPreviewResult> {
    const lei = normalizeLei(filter.lei);
    const legalName = filter.legalName?.trim();
    const countryIso2 = normalizeCountryIso2(filter.countryIso2);
    const limit = normalizeLimit(filter.limit);

    if (!lei && !legalName) {
      throw new YataverseSqlAdapterError(
        "INVALID_QUERY_FILTER",
        "querySanctionsScreeningPreview requires either legalName or lei (20 chars).",
      );
    }

    const params: Record<string, YataverseSqlParamValue> = {
      domain: "wave10",
      limit,
    };
    const whereClauses: string[] = [
      "domain = :domain",
      "class = ':sekai-hojin/SekaiSeisaiShitei'",
    ];

    if (lei && legalName) {
      params.lei_key = `lei:${lei}`;
      params.name_pattern = `%${legalName}%`;
      whereClauses.push("(external_id = :lei_key OR name LIKE :name_pattern)");
    } else if (lei) {
      params.lei_key = `lei:${lei}`;
      whereClauses.push("external_id = :lei_key");
    } else if (legalName) {
      params.name_pattern = `%${legalName}%`;
      whereClauses.push("name LIKE :name_pattern");
    }

    if (countryIso2) {
      params.country_iso2 = countryIso2;
      whereClauses.push("country_iso2 = :country_iso2");
    }

    const sql = [
      "SELECT eid, class, domain, name, country_iso2, external_id, rel_path, source_cid, tx_epoch",
      "FROM entities",
      `WHERE ${whereClauses.join(" AND ")}`,
      "ORDER BY eid ASC",
      "LIMIT :limit",
    ].join(" ");

    const queryResult = await this.executeReadOnlySql({ sql, params, maxRows: limit });
    const rows: SanctionsScreeningHitRow[] = queryResult.rows.map((row, idx) => {
      const basisCid = extractBasisCid(row);
      const domain = nonEmptyString(row.domain) ?? "wave10";
      return {
        eid: nonEmptyString(row.eid) ?? `sanction:${idx}`,
        entityName: nonEmptyString(row.name) ?? "unmeasured",
        externalId: nonEmptyString(row.external_id),
        countryIso2: nonEmptyString(row.country_iso2),
        listSource: nonEmptyString(row.list_source) ?? nonEmptyString(row.rel_path),
        relPath: nonEmptyString(row.rel_path),
        txEpoch: nonEmptyString(row.tx_epoch),
        disclaimer: SANCTIONS_PRE_SCREENING_DISCLAIMER,
        provenance: buildRowProvenance({
          dataSourceKind: "public-registry-metadata",
          provenanceBadge: "sanctions-review-hit",
          basisCid,
          sourceDataset: domain,
        }),
      };
    });

    return {
      ok: true,
      sourcePlane: "yataverse-ontology-sql",
      baseUrl: this.baseUrl,
      endpoint: queryResult.endpoint,
      boundSql: queryResult.boundSql,
      queryResult,
      disclaimer: SANCTIONS_PRE_SCREENING_DISCLAIMER,
      legalAdvice: false,
      hitCount: rows.length,
      hasReviewHit: rows.length > 0,
      status: rows.length > 0 ? "sanctions-review-hit" : "no-hit-in-indexed-public-lists",
      rows,
    };
  }
}

export function createYataverseSqlAdapter(
  options?: YataverseSqlAdapterOptions,
): YataverseSqlAdapter {
  return new YataverseSqlAdapter(options);
}

function resolveAdapter(
  adapterOrOptions?: YataverseSqlAdapter | YataverseSqlAdapterOptions,
): YataverseSqlAdapter {
  if (adapterOrOptions instanceof YataverseSqlAdapter) {
    return adapterOrOptions;
  }
  return new YataverseSqlAdapter(adapterOrOptions);
}

export async function queryGlobalManufacturerCandidates(
  filter: GlobalManufacturerCandidateFilter = {},
  adapterOrOptions?: YataverseSqlAdapter | YataverseSqlAdapterOptions,
): Promise<GlobalManufacturerCandidateResult> {
  return resolveAdapter(adapterOrOptions).queryGlobalManufacturerCandidates(filter);
}

export async function queryGleifEntityLookup(
  filter: GleifEntityLookupFilter,
  adapterOrOptions?: YataverseSqlAdapter | YataverseSqlAdapterOptions,
): Promise<GleifEntityLookupResult> {
  return resolveAdapter(adapterOrOptions).queryGleifEntityLookup(filter);
}

export async function querySanctionsScreeningPreview(
  filter: SanctionsScreeningPreviewFilter,
  adapterOrOptions?: YataverseSqlAdapter | YataverseSqlAdapterOptions,
): Promise<SanctionsScreeningPreviewResult> {
  return resolveAdapter(adapterOrOptions).querySanctionsScreeningPreview(filter);
}
