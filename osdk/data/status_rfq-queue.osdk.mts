// Auto-generated typed OSDK data definition module (.osdk.mts)
// Source EDN: cloud-itonami/app-itonami-tsukuru :: status/rfq-queue.edn
// Dual-maintenance mode: .mts is canonical; original .edn retained for lossless parity verification

export const SOURCE_METADATA = {
  "repoId": "cloud-itonami/app-itonami-tsukuru",
  "relativePath": "status/rfq-queue.edn",
  "sourceSha256": "bf1214638b8ac261ab693c143dfbaf17d3e91a9da1d016e11db3fbdf26b033cb",
  "artifactKind": "data-record",
  "schemaKind": "record-map",
  "formCount": 1,
  "dualMaintenanceMode": "mts-canonical-edn-retained",
  "generatedAt": "2026-12-07T17:37:29.348Z"
} as const;

export const OSDK_OBJECT_API_NAMES = [
  "StatusRfqQueueRecord"
] as const;

export const EDN_KEY_MAPPING = [
  {
    "ednKey": ":at",
    "keyKind": "keyword",
    "localName": "at",
    "osdkProperty": "at",
    "occurrences": 1
  },
  {
    "ednKey": ":bom-summary",
    "keyKind": "keyword",
    "localName": "bom-summary",
    "osdkProperty": "bomSummary",
    "occurrences": 1
  },
  {
    "ednKey": ":fulfillment-mode",
    "keyKind": "keyword",
    "localName": "fulfillment-mode",
    "osdkProperty": "fulfillmentMode",
    "occurrences": 1
  },
  {
    "ednKey": ":product",
    "keyKind": "keyword",
    "localName": "product",
    "osdkProperty": "product",
    "occurrences": 1
  },
  {
    "ednKey": ":record-kind",
    "keyKind": "keyword",
    "localName": "record-kind",
    "osdkProperty": "recordKind",
    "occurrences": 1
  },
  {
    "ednKey": ":status",
    "keyKind": "keyword",
    "localName": "status",
    "osdkProperty": "status",
    "occurrences": 1
  }
] as const;

export const EDN_TAGGED_VALUES = [] as const;

export const OSDK_SEED_RECORDS = [
  {
    "objectApiName": "StatusRfqQueueRecord",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::status/rfq-queue.edn#root",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::status/rfq-queue.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::status/rfq-queue.edn#root",
      "at": "2026-09-03T23:01:24+09:00",
      "product": "mk1-sandwich",
      "fulfillmentMode": ":cto",
      "bomSummary": "8部材 / 2128g / 332W",
      "recordKind": "production_order",
      "status": ":awaiting-human-approval"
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
        "2026-09-03T23:01:24+09:00"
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
          "name": "fulfillment-mode"
        },
        {
          "$edn": "kw",
          "name": "cto"
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "bom-summary"
        },
        "8部材 / 2128g / 332W"
      ],
      [
        {
          "$edn": "kw",
          "name": "record-kind"
        },
        "production_order"
      ],
      [
        {
          "$edn": "kw",
          "name": "status"
        },
        {
          "$edn": "kw",
          "name": "awaiting-human-approval"
        }
      ]
    ]
  }
] as const;
