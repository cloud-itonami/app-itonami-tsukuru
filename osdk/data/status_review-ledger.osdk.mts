// Auto-generated typed OSDK data definition module (.osdk.mts)
// Source EDN: cloud-itonami/app-itonami-tsukuru :: status/review-ledger.edn
// Dual-maintenance mode: .mts is canonical; original .edn retained for lossless parity verification

export const SOURCE_METADATA = {
  "repoId": "cloud-itonami/app-itonami-tsukuru",
  "relativePath": "status/review-ledger.edn",
  "sourceSha256": "13c8a3801d4f32014e067b473abd0b0c1383b873b97599a48c5499cb334e9f0f",
  "artifactKind": "data-record",
  "schemaKind": "collection-map",
  "formCount": 2,
  "dualMaintenanceMode": "mts-canonical-edn-retained",
  "generatedAt": "2026-12-07T17:37:29.348Z"
} as const;

export const OSDK_OBJECT_API_NAMES = [
  "StatusReviewLedgerEntry"
] as const;

export const EDN_KEY_MAPPING = [
  {
    "ednKey": ":at",
    "keyKind": "keyword",
    "localName": "at",
    "osdkProperty": "at",
    "occurrences": 2
  },
  {
    "ednKey": ":product",
    "keyKind": "keyword",
    "localName": "product",
    "osdkProperty": "product",
    "occurrences": 2
  },
  {
    "ednKey": ":reason",
    "keyKind": "keyword",
    "localName": "reason",
    "osdkProperty": "reason",
    "occurrences": 2
  },
  {
    "ednKey": ":verdict",
    "keyKind": "keyword",
    "localName": "verdict",
    "osdkProperty": "verdict",
    "occurrences": 2
  }
] as const;

export const EDN_TAGGED_VALUES = [] as const;

export const OSDK_SEED_RECORDS = [
  {
    "objectApiName": "StatusReviewLedgerEntry",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::status/review-ledger.edn#item[0]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::status/review-ledger.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::status/review-ledger.edn#item[0]",
      "at": "2026-09-03T10:13:36Z",
      "product": "mk1-sandwich",
      "verdict": ":pass",
      "reason": "BOM 8部材すべて id+envelope あり・重複なし; mounts-on 6参照すべて BOM 内に親存在; envelope 最大辺>=100mm の mobo/ram/riser/gpu/psu に insert-axis あり; cto と PSU 着脱ブラケット構成が整合"
    }
  },
  {
    "objectApiName": "StatusReviewLedgerEntry",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::status/review-ledger.edn#item[1]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::status/review-ledger.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::status/review-ledger.edn#item[1]",
      "at": "2026-09-11T17:17:21+09:00",
      "product": "mk1-sandwich",
      "verdict": ":pass",
      "reason": "再審査 2026-09-11: BOM 8部材 id+envelope 完備・重複なし; mounts-on 6参照の親はすべて BOM 内; 大型部材 (mobo 170 / ram 134 / riser 200 / gpu 267 / psu 125) に insert-axis (:none 含む) あり; cto + PSU 着脱ブラケット (ADR-2607270000 §9c) と整合"
    }
  }
] as const;

export const CANONICAL_EDN_FORMS = [
  {
    "$edn": "map",
    "entries": [
      [
        {
          "$edn": "kw",
          "name": "at"
        },
        "2026-09-03T10:13:36Z"
      ],
      [
        {
          "$edn": "kw",
          "name": "product"
        },
        "mk1-sandwich"
      ],
      [
        {
          "$edn": "kw",
          "name": "verdict"
        },
        {
          "$edn": "kw",
          "name": "pass"
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "reason"
        },
        "BOM 8部材すべて id+envelope あり・重複なし; mounts-on 6参照すべて BOM 内に親存在; envelope 最大辺>=100mm の mobo/ram/riser/gpu/psu に insert-axis あり; cto と PSU 着脱ブラケット構成が整合"
      ]
    ]
  },
  {
    "$edn": "map",
    "entries": [
      [
        {
          "$edn": "kw",
          "name": "at"
        },
        "2026-09-11T17:17:21+09:00"
      ],
      [
        {
          "$edn": "kw",
          "name": "product"
        },
        "mk1-sandwich"
      ],
      [
        {
          "$edn": "kw",
          "name": "verdict"
        },
        {
          "$edn": "kw",
          "name": "pass"
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "reason"
        },
        "再審査 2026-09-11: BOM 8部材 id+envelope 完備・重複なし; mounts-on 6参照の親はすべて BOM 内; 大型部材 (mobo 170 / ram 134 / riser 200 / gpu 267 / psu 125) に insert-axis (:none 含む) あり; cto + PSU 着脱ブラケット (ADR-2607270000 §9c) と整合"
      ]
    ]
  }
] as const;
