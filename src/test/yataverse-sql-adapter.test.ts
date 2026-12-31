import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_TSUKURU_LOOPBACK_URL,
  DEFAULT_TSUKURU_OSDK_URL,
  createTsukuruOsdkClient,
  resolveExplicitLoopbackUrl,
} from "../lib/tsukuru-osdk-client";
import {
  DEFAULT_YATAVERSE_SQL_URL,
  SANCTIONS_PRE_SCREENING_DISCLAIMER,
  YataverseSqlAdapterError,
  assertSafeYataverseBaseUrl,
  createYataverseSqlAdapter,
  queryGleifEntityLookup,
  queryGlobalManufacturerCandidates,
  querySanctionsScreeningPreview,
  validateAndBindYataverseSql,
} from "../lib/yataverse-sql-adapter";

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Yataverse Ontology SQL adapter & port 8788 elimination (AWAI-5016)", () => {
  it("replaces legacy port 8788 defaults with https://yataverse.com and null loopback", () => {
    expect(DEFAULT_YATAVERSE_SQL_URL).toBe("https://yataverse.com");
    expect(DEFAULT_TSUKURU_OSDK_URL).toBe("https://yataverse.com");
    expect(DEFAULT_TSUKURU_LOOPBACK_URL).toBeNull();
    expect(resolveExplicitLoopbackUrl(null)).toBeNull();
    expect(resolveExplicitLoopbackUrl("")).toBeNull();
    expect(resolveExplicitLoopbackUrl("http://127.0.0.1:18789")).toBe(
      "http://127.0.0.1:18789",
    );

    const defaultBundle = createTsukuruOsdkClient({ preferTauriBridge: false });
    expect(defaultBundle.baseUrl).toBe("https://yataverse.com");
    expect(defaultBundle.configuredLoopbackUrl).toBeNull();
  });

  it("rejects reserved port 8788 fail-closed across every validator and client factory", () => {
    const blockedUrls = [
      "http://127.0.0.1:8788",
      "https://127.0.0.1:8788",
      "http://localhost:8788",
      "http://[::1]:8788",
      "https://yataverse.com:8788",
    ];
    for (const url of blockedUrls) {
      expect(() =>
        assertSafeYataverseBaseUrl(url, { allowLoopbackHttp: true }),
      ).toThrowError(YataverseSqlAdapterError);
      try {
        assertSafeYataverseBaseUrl(url, { allowLoopbackHttp: true });
      } catch (err) {
        expect((err as YataverseSqlAdapterError).code).toBe(
          "YATAVERSE_PORT_8788_FORBIDDEN",
        );
        expect((err as YataverseSqlAdapterError).silentFallbackBlocked).toBe(true);
      }
    }

    expect(() =>
      createTsukuruOsdkClient({
        baseUrl: "http://127.0.0.1:8788",
        preferTauriBridge: false,
      }),
    ).toThrow(/YATAVERSE_PORT_8788_FORBIDDEN/);

    expect(() =>
      createTsukuruOsdkClient({
        loopbackUrl: "http://127.0.0.1:8788",
        preferTauriBridge: false,
      }),
    ).toThrow(/YATAVERSE_PORT_8788_FORBIDDEN/);

    expect(() => resolveExplicitLoopbackUrl("http://[::1]:8788")).toThrow(
      /YATAVERSE_PORT_8788_FORBIDDEN/,
    );
  });

  it("blocks *.gftd.* hosts, SSRF private/metadata/loopback IPs, non-HTTPS, and URL credentials", () => {
    for (const gftdUrl of [
      "https://gftd.co.jp",
      "https://api.gftd.co.jp",
      "https://node.gftd.dev",
    ]) {
      expect(() => assertSafeYataverseBaseUrl(gftdUrl)).toThrow(/GFTD_HOST_FORBIDDEN/);
    }

    for (const ssrfUrl of [
      "https://10.0.0.1",
      "https://169.254.169.254/latest/meta-data",
      "https://192.168.1.10",
      "https://172.16.0.5",
      "https://100.64.0.1",
      "https://[fe80::1]",
      "https://[fd00::1]",
      "https://metadata.google.internal",
    ]) {
      expect(() => assertSafeYataverseBaseUrl(ssrfUrl)).toThrow(
        /SSRF_PRIVATE_HOST_FORBIDDEN/,
      );
    }

    expect(() => assertSafeYataverseBaseUrl("http://127.0.0.1:9000")).toThrow(
      /LOOPBACK_UNREVIEWED_FORBIDDEN/,
    );
    expect(() => assertSafeYataverseBaseUrl("https://localhost:8443")).toThrow(
      /LOOPBACK_UNREVIEWED_FORBIDDEN/,
    );
    expect(() => assertSafeYataverseBaseUrl("http://yataverse.com")).toThrow(
      /HTTPS_REQUIRED_FAIL_CLOSED/,
    );
    expect(() => assertSafeYataverseBaseUrl("ftp://yataverse.com")).toThrow(
      /INVALID_YATAVERSE_URL/,
    );
    expect(() => assertSafeYataverseBaseUrl("https://user:pass@yataverse.com")).toThrow(
      /URL_CREDENTIALS_FORBIDDEN/,
    );
    expect(() =>
      resolveExplicitLoopbackUrl("https://yataverse.com"),
    ).toThrow(/NON_LOOPBACK_ENDPOINT/);
  });

  it("enforces strict read-only SELECT/WITH allowlist, blocking mutations, comments, semicolons, unknown tables, and secrets", () => {
    const blockedQueries: Array<[string, RegExp]> = [
      ["", /EMPTY_SQL_FORBIDDEN/],
      ["INSERT INTO entities (eid) VALUES ('x')", /MUTATION_SQL_FORBIDDEN/],
      ["UPDATE entities SET name = 'x'", /MUTATION_SQL_FORBIDDEN/],
      ["DELETE FROM entities WHERE eid = 'x'", /MUTATION_SQL_FORBIDDEN/],
      ["DROP TABLE entities", /MUTATION_SQL_FORBIDDEN/],
      ["ALTER TABLE entities ADD COLUMN x TEXT", /MUTATION_SQL_FORBIDDEN/],
      ["CREATE TABLE evil (id TEXT)", /MUTATION_SQL_FORBIDDEN/],
      ["PRAGMA table_info(entities)", /MUTATION_SQL_FORBIDDEN/],
      ["TRUNCATE TABLE entities", /MUTATION_SQL_FORBIDDEN/],
      ["SELECT eid FROM entities; DROP TABLE entities", /MULTI_STATEMENT_SQL_FORBIDDEN/],
      ["SELECT eid FROM entities;", /MULTI_STATEMENT_SQL_FORBIDDEN/],
      ["SELECT eid FROM entities -- trailing comment", /SQL_COMMENT_INJECTION_FORBIDDEN/],
      ["SELECT /* inline */ eid FROM entities", /SQL_COMMENT_INJECTION_FORBIDDEN/],
      ["SELECT eid FROM secret_table", /UNKNOWN_SQL_TABLE_FORBIDDEN/],
      ["SELECT 'unterminated FROM entities", /UNTERMINATED_SQL_STRING/],
      ["SELECT 1", /MISSING_FROM_TABLE/],
    ];

    for (const [sql, pattern] of blockedQueries) {
      expect(() => validateAndBindYataverseSql(sql), sql).toThrow(pattern);
    }

    expect(() =>
      validateAndBindYataverseSql("SELECT eid FROM entities WHERE name = :apiKey", {
        apiKey: "nope",
      }),
    ).toThrow(/ADR0093_SECRET_FORBIDDEN/);

    const syntheticToken = ["ghp", "_", "a".repeat(20)].join("");
    expect(() =>
      validateAndBindYataverseSql("SELECT eid FROM entities WHERE name = :name", {
        name: syntheticToken,
      }),
    ).toThrow(/ADR0093_SECRET_FORBIDDEN/);

    const cteOk = validateAndBindYataverseSql(
      "WITH filtered AS (SELECT eid, name FROM entities WHERE domain = :domain) SELECT eid, name FROM filtered LIMIT :limit",
      { domain: "wave10", limit: 10 },
    );
    expect(cteOk.boundSql).toBe(
      "WITH filtered AS (SELECT eid, name FROM entities WHERE domain = 'wave10') SELECT eid, name FROM filtered LIMIT 10",
    );
    expect(cteOk.tablesReferenced).toEqual(["entities", "filtered"]);
  });

  it("binds named :param values safely and preserves quoted Ontology class tokens", () => {
    const bound = validateAndBindYataverseSql(
      "SELECT eid, name FROM entities WHERE class = ':sekai-hojin/SekaiHojinKihon' AND name = :company AND active = :active AND extra = :extra LIMIT :limit",
      {
        company: "O'Reilly Precision Ltd.",
        active: true,
        extra: null,
        limit: 5,
      },
    );
    expect(bound.boundSql).toBe(
      "SELECT eid, name FROM entities WHERE class = ':sekai-hojin/SekaiHojinKihon' AND name = 'O''Reilly Precision Ltd.' AND active = TRUE AND extra = NULL LIMIT 5",
    );

    expect(() =>
      validateAndBindYataverseSql("SELECT eid FROM entities WHERE domain = :missing", {}),
    ).toThrow(/MISSING_SQL_PARAMETER/);

    expect(() =>
      validateAndBindYataverseSql("SELECT eid FROM entities LIMIT :limit", {
        limit: Number.POSITIVE_INFINITY,
      }),
    ).toThrow(/INVALID_SQL_PARAMETER/);

    expect(() =>
      validateAndBindYataverseSql("SELECT eid FROM entities WHERE name = :name", {
        name: "bad\0value",
      }),
    ).toThrow(/INVALID_SQL_PARAMETER/);
  });

  it("queries global manufacturer candidates with distinct provenance badges and full B2/zero-PII invariants", async () => {
    const fetchMock = vi.fn<typeof fetch>(async (_input, init) => {
      const payload = JSON.parse(String(init?.body ?? "{}")) as {
        sql: string;
        boundSql: string;
        parameters: Record<string, unknown>;
      };
      expect(payload.sql).toContain("FROM entities");
      expect(payload.parameters.country_iso2).toBe("JP");
      expect(payload.parameters.isic_pattern).toBe("%2591%");
      expect(payload.parameters.search_pattern).toBe("%Precision%");
      expect(payload.parameters.limit).toBe(10);

      return makeJsonResponse({
        columns: [
          "eid",
          "class",
          "domain",
          "name",
          "country_iso2",
          "external_id",
          "rel_path",
          "source_cid",
          "tx_epoch",
        ],
        rows: [
          {
            eid: "cand:jp-001",
            class: ":tsukuru/CandidateManufacturer",
            domain: "tsukuru-candidates",
            name: "Osaka CNC Candidate KK",
            country_iso2: "JP",
            external_id: null,
            rel_path: "isic:2591/jp/osaka",
            source_cid: "bafkreicandidatecid001",
            tx_epoch: "2026-12-20T00:00:00Z",
          },
          {
            eid: "sekai:lei:353800TEST0000000001",
            class: ":sekai-hojin/SekaiHojinKihon",
            domain: "wave10",
            name: "Tokyo Precision Corp",
            country_iso2: "JP",
            external_id: "lei:353800TEST0000000001",
            rel_path: "gleif/isic:2591/jp",
            source_cid: "bafkreigleichash0002",
            tx_epoch: "2026-12-21T00:00:00Z",
          },
          {
            eid: "sanction:hit:003",
            class: ":sekai-hojin/SekaiSeisaiShitei",
            domain: "wave10",
            name: "Flagged Precision Entity",
            country_iso2: "JP",
            external_id: "lei:353800FLAG0000000003",
            rel_path: "sanctions/ofac/flagged",
            source_cid: "bafkreisanctioncid0003",
            tx_epoch: "2026-12-21T00:00:00Z",
          },
          {
            eid: "renkei:nocid:004",
            class: ":renkei-er/ResolvedEntityLink",
            domain: "renkei-er",
            name: "Unmeasured Precision Link",
            country_iso2: "JP",
            external_id: null,
            rel_path: "renkei-er/isic:2591",
            source_cid: "",
            tx_epoch: "2026-12-19T00:00:00Z",
          },
        ],
      });
    });

    const adapter = createYataverseSqlAdapter({ fetchImpl: fetchMock });
    const res = await queryGlobalManufacturerCandidates(
      { countryIso2: "jp", isicPrefix: "2591", searchTerm: "Precision", limit: 10 },
      adapter,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://yataverse.com/ontology/v2/sql");
    expect(res.rowCount).toBe(4);

    const [cand, gleif, hit, unmeasured] = res.rows;
    expect(cand?.provenance.provenanceBadge).toBe("candidate-unverified");
    expect(cand?.provenance.dataSourceKind).toBe("candidate-unverified");
    expect(cand?.onboarded).toBe(false);

    expect(gleif?.provenance.provenanceBadge).toBe("observed-public-registry");
    expect(gleif?.provenance.dataSourceKind).toBe("public-registry-metadata");
    expect(gleif?.leiCode).toBe("353800TEST0000000001");

    expect(hit?.provenance.provenanceBadge).toBe("sanctions-review-hit");
    expect(hit?.sanctionsReviewHit).toBe(true);

    expect(unmeasured?.provenance.provenanceBadge).toBe("unmeasured");
    expect(unmeasured?.provenance.basisCid).toBeNull();

    for (const row of res.rows) {
      expect(row.provenance.sourcePlane).toBe("yataverse-ontology-sql");
      expect(row.provenance.laborProvenance).toBe("unknown");
      expect(row.provenance.piiExcluded).toBe(true);
      expect(row.provenance.fullTextBytesHeld).toBe(0);
      expect(row.provenance.b2BackedOnly).toBe(true);
      expect(row.provenance.r2Used).toBe(false);
      expect(row.provenance.contactAuthority).toBe(false);
      expect(row.provenance.proposalOnly).toBe(true);
    }

    await expect(
      adapter.queryGlobalManufacturerCandidates({ countryIso2: "JPN" }),
    ).rejects.toThrow(/INVALID_QUERY_FILTER/);
    await expect(
      adapter.queryGlobalManufacturerCandidates({ isicPrefix: "abc" }),
    ).rejects.toThrow(/INVALID_QUERY_FILTER/);
  });

  it("supports GLEIF entity lookup and sanctions pre-screening preview with explicit non-legal-advice disclaimer", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        makeJsonResponse({
          rows: [
            {
              eid: "sekai:gleif:353800DEMO0000000099",
              class: ":sekai-hojin/SekaiHojinKihon",
              domain: "wave10",
              name: "Nippon Diecast Co., Ltd.",
              country_iso2: "JP",
              external_id: "lei:353800DEMO0000000099",
              parent_key: "lei:353800PARENT00000001",
              source_cid: "bafkreigleiflookup0099",
            },
          ],
        }),
      )
      .mockResolvedValueOnce(
        makeJsonResponse({
          rows: [
            {
              eid: "sanction:ofac:9901",
              class: ":sekai-hojin/SekaiSeisaiShitei",
              domain: "wave10",
              name: "Example Restricted Corp",
              country_iso2: "XX",
              external_id: "lei:000000RESTRICTED0001",
              rel_path: "sanctions/ofac/sdn",
              source_cid: "bafkreiofacsanction9901",
            },
          ],
        }),
      )
      .mockResolvedValueOnce(makeJsonResponse({ rows: [] }));

    const adapter = createYataverseSqlAdapter({ fetchImpl: fetchMock });

    const gleif = await queryGleifEntityLookup(
      { lei: "353800demo0000000099" },
      adapter,
    );
    expect(gleif.rowCount).toBe(1);
    expect(gleif.rows[0]?.lei).toBe("353800DEMO0000000099");
    expect(gleif.rows[0]?.provenance.provenanceBadge).toBe("observed-public-registry");

    await expect(queryGleifEntityLookup({}, adapter)).rejects.toThrow(
      /INVALID_QUERY_FILTER/,
    );

    const hitRes = await querySanctionsScreeningPreview(
      { legalName: "Example Restricted Corp" },
      adapter,
    );
    expect(hitRes.hasReviewHit).toBe(true);
    expect(hitRes.hitCount).toBe(1);
    expect(hitRes.status).toBe("sanctions-review-hit");
    expect(hitRes.legalAdvice).toBe(false);
    expect(hitRes.disclaimer).toBe(SANCTIONS_PRE_SCREENING_DISCLAIMER);
    expect(hitRes.rows[0]?.provenance.provenanceBadge).toBe("sanctions-review-hit");
    expect(hitRes.rows[0]?.disclaimer).toBe("pre-screening signal, not legal advice");

    const clearRes = await querySanctionsScreeningPreview(
      { legalName: "Clean Example Corp" },
      adapter,
    );
    expect(clearRes.hasReviewHit).toBe(false);
    expect(clearRes.status).toBe("no-hit-in-indexed-public-lists");
    expect(clearRes.disclaimer).toBe(SANCTIONS_PRE_SCREENING_DISCLAIMER);
  });

  it("fails closed on offline network failure, HTTP 404, and invalid responses without falling back to demo-seed", async () => {
    const offlineAdapter = createYataverseSqlAdapter({
      fetchImpl: async () => {
        throw new TypeError("Failed to fetch");
      },
    });
    await expect(
      offlineAdapter.queryGlobalManufacturerCandidates({ countryIso2: "JP" }),
    ).rejects.toMatchObject({
      code: "YATAVERSE_NETWORK_ERROR",
      silentFallbackBlocked: true,
    });

    const notFoundAdapter = createYataverseSqlAdapter({
      fetchImpl: async () =>
        makeJsonResponse({ errorCode: "NOT_FOUND", message: "missing pack" }, 404),
    });
    await expect(
      notFoundAdapter.queryGlobalManufacturerCandidates({ countryIso2: "JP" }),
    ).rejects.toMatchObject({
      code: "YATAVERSE_HTTP_ERROR",
      httpStatus: 404,
      silentFallbackBlocked: true,
    });

    const malformedAdapter = createYataverseSqlAdapter({
      fetchImpl: async () => new Response("<html>not-json</html>", { status: 200 }),
    });
    await expect(
      malformedAdapter.queryGlobalManufacturerCandidates({ countryIso2: "JP" }),
    ).rejects.toMatchObject({
      code: "YATAVERSE_INVALID_RESPONSE",
      silentFallbackBlocked: true,
    });
  });
});
