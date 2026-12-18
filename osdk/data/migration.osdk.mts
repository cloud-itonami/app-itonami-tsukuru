// Auto-generated typed OSDK data definition module (.osdk.mts)
// Source EDN: cloud-itonami/app-itonami-tsukuru :: migration.edn
// Dual-maintenance mode: .mts is canonical; original .edn retained for lossless parity verification

export const SOURCE_METADATA = {
  "repoId": "cloud-itonami/app-itonami-tsukuru",
  "relativePath": "migration.edn",
  "sourceSha256": "04353b743854001b49d368c102c49add2268f1fd55599a48730194113b8ecaa7",
  "artifactKind": "data-record",
  "schemaKind": "record-map",
  "formCount": 1,
  "dualMaintenanceMode": "mts-canonical-edn-retained",
  "generatedAt": "2026-12-07T17:37:29.348Z"
} as const;

export const OSDK_OBJECT_API_NAMES = [
  "MigrationRecord"
] as const;

export const EDN_KEY_MAPPING = [
  {
    "ednKey": ":allowed-additions",
    "keyKind": "keyword",
    "localName": "allowed-additions",
    "osdkProperty": "allowedAdditions",
    "occurrences": 1
  },
  {
    "ednKey": ":bytes",
    "keyKind": "keyword",
    "localName": "bytes",
    "osdkProperty": "bytes",
    "occurrences": 1
  },
  {
    "ednKey": ":destination",
    "keyKind": "keyword",
    "localName": "destination",
    "osdkProperty": "destination",
    "occurrences": 1
  },
  {
    "ednKey": ":identity",
    "keyKind": "keyword",
    "localName": "identity",
    "osdkProperty": "identity",
    "occurrences": 1
  },
  {
    "ednKey": ":path",
    "keyKind": "keyword",
    "localName": "path",
    "osdkProperty": "path",
    "occurrences": 1
  },
  {
    "ednKey": ":repository",
    "keyKind": "keyword",
    "localName": "repository",
    "osdkProperty": "repository",
    "occurrences": 2
  },
  {
    "ednKey": ":revision",
    "keyKind": "keyword",
    "localName": "revision",
    "osdkProperty": "revision",
    "occurrences": 1
  },
  {
    "ednKey": ":schema",
    "keyKind": "keyword",
    "localName": "schema",
    "osdkProperty": "schema",
    "occurrences": 1
  },
  {
    "ednKey": ":source",
    "keyKind": "keyword",
    "localName": "source",
    "osdkProperty": "source",
    "occurrences": 1
  },
  {
    "ednKey": ":tracked-files",
    "keyKind": "keyword",
    "localName": "tracked-files",
    "osdkProperty": "trackedFiles",
    "occurrences": 1
  },
  {
    "ednKey": ":tree",
    "keyKind": "keyword",
    "localName": "tree",
    "osdkProperty": "tree",
    "occurrences": 1
  }
] as const;

export const EDN_TAGGED_VALUES = [] as const;

export const OSDK_SEED_RECORDS = [
  {
    "objectApiName": "MigrationRecord",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::migration.edn#root",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::migration.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::migration.edn#root",
      "schema": "etzhayyim.migration/v1",
      "source": "{\":repository\":\"etzhayyim/root\",\":revision\":\"cc681c5a5be287a59f7a330e44f5675ecb530490\",\":path\":\"60-apps/etzhayyim-project-tsukuru\",\":tree\":\"220d32afa118755a78a5ddb56618adf66791c5b1\",\":tracked-files\":35,\":bytes\":151875}",
      "destination": "{\":repository\":\"etzhayyim/com-etzhayyim-app-tsukuru\"}",
      "identity": "{\":allowed-additions\":[\"README.edn\",\"migration.edn\",\"docs/operator-quickstart.md\"]}"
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
          "name": "schema"
        },
        "etzhayyim.migration/v1"
      ],
      [
        {
          "$edn": "kw",
          "name": "source"
        },
        {
          "$edn": "map",
          "entries": [
            [
              {
                "$edn": "kw",
                "name": "repository"
              },
              "etzhayyim/root"
            ],
            [
              {
                "$edn": "kw",
                "name": "revision"
              },
              "cc681c5a5be287a59f7a330e44f5675ecb530490"
            ],
            [
              {
                "$edn": "kw",
                "name": "path"
              },
              "60-apps/etzhayyim-project-tsukuru"
            ],
            [
              {
                "$edn": "kw",
                "name": "tree"
              },
              "220d32afa118755a78a5ddb56618adf66791c5b1"
            ],
            [
              {
                "$edn": "kw",
                "name": "tracked-files"
              },
              35
            ],
            [
              {
                "$edn": "kw",
                "name": "bytes"
              },
              151875
            ]
          ]
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "destination"
        },
        {
          "$edn": "map",
          "entries": [
            [
              {
                "$edn": "kw",
                "name": "repository"
              },
              "etzhayyim/com-etzhayyim-app-tsukuru"
            ]
          ]
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "identity"
        },
        {
          "$edn": "map",
          "entries": [
            [
              {
                "$edn": "kw",
                "name": "allowed-additions"
              },
              {
                "$edn": "vec",
                "items": [
                  "README.edn",
                  "migration.edn",
                  "docs/operator-quickstart.md"
                ]
              }
            ]
          ]
        }
      ]
    ]
  }
] as const;
