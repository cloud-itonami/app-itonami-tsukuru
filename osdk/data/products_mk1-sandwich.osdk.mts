// Auto-generated typed OSDK data definition module (.osdk.mts)
// Source EDN: cloud-itonami/app-itonami-tsukuru :: products/mk1-sandwich.edn
// Dual-maintenance mode: .mts is canonical; original .edn retained for lossless parity verification

export const SOURCE_METADATA = {
  "repoId": "cloud-itonami/app-itonami-tsukuru",
  "relativePath": "products/mk1-sandwich.edn",
  "sourceSha256": "bb1b8af87668c0180f156964ffc0a94cd1149114c294835e7f84c7bfe0c4da19",
  "artifactKind": "data-record",
  "schemaKind": "record-map",
  "formCount": 1,
  "dualMaintenanceMode": "mts-canonical-edn-retained",
  "generatedAt": "2026-12-07T17:37:29.348Z"
} as const;

export const OSDK_OBJECT_API_NAMES = [
  "ProductsMk1SandwichRecord",
  "ProductsMk1SandwichPartsItem",
  "ProductsMk1SandwichPlacementsItem"
] as const;

export const EDN_KEY_MAPPING = [
  {
    "ednKey": ":at",
    "keyKind": "keyword",
    "localName": "at",
    "osdkProperty": "at",
    "occurrences": 8
  },
  {
    "ednKey": ":part/envelope",
    "keyKind": "keyword",
    "namespace": "part",
    "localName": "envelope",
    "osdkProperty": "partEnvelope",
    "occurrences": 8
  },
  {
    "ednKey": ":part/fit-class",
    "keyKind": "keyword",
    "namespace": "part",
    "localName": "fit-class",
    "osdkProperty": "partFitClass",
    "occurrences": 8
  },
  {
    "ednKey": ":part/id",
    "keyKind": "keyword",
    "namespace": "part",
    "localName": "id",
    "osdkProperty": "partId",
    "occurrences": 16
  },
  {
    "ednKey": ":part/insert-axis",
    "keyKind": "keyword",
    "namespace": "part",
    "localName": "insert-axis",
    "osdkProperty": "partInsertAxis",
    "occurrences": 8
  },
  {
    "ednKey": ":part/mass-g",
    "keyKind": "keyword",
    "namespace": "part",
    "localName": "mass-g",
    "osdkProperty": "partMassG",
    "occurrences": 8
  },
  {
    "ednKey": ":part/mounts-on",
    "keyKind": "keyword",
    "namespace": "part",
    "localName": "mounts-on",
    "osdkProperty": "partMountsOn",
    "occurrences": 6
  },
  {
    "ednKey": ":part/name",
    "keyKind": "keyword",
    "namespace": "part",
    "localName": "name",
    "osdkProperty": "partName",
    "occurrences": 8
  },
  {
    "ednKey": ":part/power-w",
    "keyKind": "keyword",
    "namespace": "part",
    "localName": "power-w",
    "osdkProperty": "partPowerW",
    "occurrences": 8
  },
  {
    "ednKey": ":part/qty",
    "keyKind": "keyword",
    "namespace": "part",
    "localName": "qty",
    "osdkProperty": "partQty",
    "occurrences": 8
  },
  {
    "ednKey": ":parts",
    "keyKind": "keyword",
    "localName": "parts",
    "osdkProperty": "parts",
    "occurrences": 1
  },
  {
    "ednKey": ":placements",
    "keyKind": "keyword",
    "localName": "placements",
    "osdkProperty": "placements",
    "occurrences": 1
  },
  {
    "ednKey": ":product/fulfillment-mode",
    "keyKind": "keyword",
    "namespace": "product",
    "localName": "fulfillment-mode",
    "osdkProperty": "productFulfillmentMode",
    "occurrences": 1
  },
  {
    "ednKey": ":product/id",
    "keyKind": "keyword",
    "namespace": "product",
    "localName": "id",
    "osdkProperty": "productId",
    "occurrences": 1
  },
  {
    "ednKey": ":product/name",
    "keyKind": "keyword",
    "namespace": "product",
    "localName": "name",
    "osdkProperty": "productName",
    "occurrences": 1
  },
  {
    "ednKey": ":wall-mm",
    "keyKind": "keyword",
    "localName": "wall-mm",
    "osdkProperty": "wallMm",
    "occurrences": 1
  }
] as const;

export const EDN_TAGGED_VALUES = [] as const;

export const OSDK_SEED_RECORDS = [
  {
    "objectApiName": "ProductsMk1SandwichRecord",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#root",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#root",
      "productId": "mk1-sandwich",
      "productName": "叢雲 MK-1 sandwich enclosure (Arc Pro B70)",
      "productFulfillmentMode": ":cto",
      "wallMm": 3,
      "parts": "[{\":part/id\":\"mobo-b650i\",\":part/name\":\"ASRock B650I Lightning WiFi (mini-ITX)\",\":part/envelope\":[36,170,170],\":part/mass-g\":480,\":part/power-w\":15,\":part/qty\":1,\":part/insert-axis\":\":none\",\":part/fit-class\":\":standard\"},{\":part/id\":\"cpu-7700\",\":part/name\":\"AMD Ryzen 7 7700 (8C/16T, 65W)\",\":part/envelope\":[8,40,40],\":part/mass-g\":75,\":part/power-w\":65,\":part/qty\":1,\":part/mounts-on\":\"mobo-b650i\",\":part/insert-axis\":\":none\",\":part/fit-class\":\":fit\"},{\":part/id\":\"cooler-lp\",\":part/name\":\"低背 CPU クーラー 37mm / 95x95 (NH-L9a-AM5 級)\",\":part/envelope\":[37,95,95],\":part/mass-g\":385,\":part/power-w\":3,\":part/qty\":1,\":part/mounts-on\":\"cpu-7700\",\":part/insert-axis\":\":none\",\":part/fit-class\":\":fit\"},{\":part/id\":\"ram-ddr5\",\":part/name\":\"DDR5-5600 16GB UDIMM\",\":part/envelope\":[4,32,134],\":part/mass-g\":35,\":part/power-w\":6,\":part/qty\":2,\":part/mounts-on\":\"mobo-b650i\",\":part/insert-axis\":\":none\",\":part/fit-class\":\":fit\"},{\":part/id\":\"ssd-m2\",\":part/name\":\"1TB PCIe 4.0 NVMe M.2 2280 (mobo 裏面実装)\",\":part/envelope\":[4,22,80],\":part/mass-g\":8,\":part/power-w\":7,\":part/qty\":1,\":part/mounts-on\":\"mobo-b650i\",\":part/insert-axis\":\":none\",\":part/fit-class\":\":fit\"},{\":part/id\":\"riser\",\":part/name\":\"PCIe 5.0 x16 フレキシブルライザー 200mm\",\":part/envelope\":[10,30,200],\":part/mass-g\":60,\":part/power-w\":0,\":part/qty\":1,\":part/mounts-on\":\"mobo-b650i\",\":part/insert-axis\":\":none\",\":part/fit-class\":\":loose\"},{\":part/id\":\"gpu-b70\",\":part/name\":\"Intel Arc Pro B70 32GB GDDR6 (dual-slot blower)\",\":part/envelope\":[39,110,267],\":part/mass-g\":1050,\":part/power-w\":230,\":part/qty\":1,\":part/mounts-on\":\"riser\",\":part/insert-axis\":\":x\",\":part/fit-class\":\":standard\"},{\":part/id\":\"psu-sfx750\",\":part/name\":\"750W SFX 80+ Gold (ATX 3.1 / 12V-2x6)\",\":part/envelope\":[125,63,100],\":part/mass-g\":1000,\":part/power-w\":0,\":part/qty\":1,\":part/insert-axis\":\":x\",\":part/fit-class\":\":standard\"}]",
      "placements": "[{\":part/id\":\"ssd-m2\",\":at\":[3,60,30]},{\":part/id\":\"mobo-b650i\",\":at\":[7,3,3]},{\":part/id\":\"cpu-7700\",\":at\":[43,30,30]},{\":part/id\":\"cooler-lp\",\":at\":[51,20,20]},{\":part/id\":\"ram-ddr5\",\":at\":[43,130,6]},{\":part/id\":\"riser\",\":at\":[43,130,178]},{\":part/id\":\"gpu-b70\",\":at\":[100,3,8]},{\":part/id\":\"psu-sfx750\",\":at\":[3,3,300]}]"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPartsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[0]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[0]",
      "partId": "mobo-b650i",
      "partName": "ASRock B650I Lightning WiFi (mini-ITX)",
      "partEnvelope": "[36,170,170]",
      "partMassG": 480,
      "partPowerW": 15,
      "partQty": 1,
      "partInsertAxis": ":none",
      "partFitClass": ":standard",
      "partMountsOn": ""
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPartsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[1]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[1]",
      "partId": "cpu-7700",
      "partName": "AMD Ryzen 7 7700 (8C/16T, 65W)",
      "partEnvelope": "[8,40,40]",
      "partMassG": 75,
      "partPowerW": 65,
      "partQty": 1,
      "partInsertAxis": ":none",
      "partFitClass": ":fit",
      "partMountsOn": "mobo-b650i"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPartsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[2]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[2]",
      "partId": "cooler-lp",
      "partName": "低背 CPU クーラー 37mm / 95x95 (NH-L9a-AM5 級)",
      "partEnvelope": "[37,95,95]",
      "partMassG": 385,
      "partPowerW": 3,
      "partQty": 1,
      "partInsertAxis": ":none",
      "partFitClass": ":fit",
      "partMountsOn": "cpu-7700"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPartsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[3]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[3]",
      "partId": "ram-ddr5",
      "partName": "DDR5-5600 16GB UDIMM",
      "partEnvelope": "[4,32,134]",
      "partMassG": 35,
      "partPowerW": 6,
      "partQty": 2,
      "partInsertAxis": ":none",
      "partFitClass": ":fit",
      "partMountsOn": "mobo-b650i"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPartsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[4]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[4]",
      "partId": "ssd-m2",
      "partName": "1TB PCIe 4.0 NVMe M.2 2280 (mobo 裏面実装)",
      "partEnvelope": "[4,22,80]",
      "partMassG": 8,
      "partPowerW": 7,
      "partQty": 1,
      "partInsertAxis": ":none",
      "partFitClass": ":fit",
      "partMountsOn": "mobo-b650i"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPartsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[5]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[5]",
      "partId": "riser",
      "partName": "PCIe 5.0 x16 フレキシブルライザー 200mm",
      "partEnvelope": "[10,30,200]",
      "partMassG": 60,
      "partPowerW": 0,
      "partQty": 1,
      "partInsertAxis": ":none",
      "partFitClass": ":loose",
      "partMountsOn": "mobo-b650i"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPartsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[6]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[6]",
      "partId": "gpu-b70",
      "partName": "Intel Arc Pro B70 32GB GDDR6 (dual-slot blower)",
      "partEnvelope": "[39,110,267]",
      "partMassG": 1050,
      "partPowerW": 230,
      "partQty": 1,
      "partInsertAxis": ":x",
      "partFitClass": ":standard",
      "partMountsOn": "riser"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPartsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[7]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:parts[7]",
      "partId": "psu-sfx750",
      "partName": "750W SFX 80+ Gold (ATX 3.1 / 12V-2x6)",
      "partEnvelope": "[125,63,100]",
      "partMassG": 1000,
      "partPowerW": 0,
      "partQty": 1,
      "partInsertAxis": ":x",
      "partFitClass": ":standard",
      "partMountsOn": ""
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPlacementsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[0]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[0]",
      "partId": "ssd-m2",
      "at": "[3,60,30]"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPlacementsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[1]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[1]",
      "partId": "mobo-b650i",
      "at": "[7,3,3]"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPlacementsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[2]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[2]",
      "partId": "cpu-7700",
      "at": "[43,30,30]"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPlacementsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[3]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[3]",
      "partId": "cooler-lp",
      "at": "[51,20,20]"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPlacementsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[4]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[4]",
      "partId": "ram-ddr5",
      "at": "[43,130,6]"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPlacementsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[5]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[5]",
      "partId": "riser",
      "at": "[43,130,178]"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPlacementsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[6]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[6]",
      "partId": "gpu-b70",
      "at": "[100,3,8]"
    }
  },
  {
    "objectApiName": "ProductsMk1SandwichPlacementsItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[7]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::products/mk1-sandwich.edn#:placements[7]",
      "partId": "psu-sfx750",
      "at": "[3,3,300]"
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
          "ns": "product",
          "name": "id"
        },
        "mk1-sandwich"
      ],
      [
        {
          "$edn": "kw",
          "ns": "product",
          "name": "name"
        },
        "叢雲 MK-1 sandwich enclosure (Arc Pro B70)"
      ],
      [
        {
          "$edn": "kw",
          "ns": "product",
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
          "name": "wall-mm"
        },
        3
      ],
      [
        {
          "$edn": "kw",
          "name": "parts"
        },
        {
          "$edn": "vec",
          "items": [
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "mobo-b650i"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "name"
                  },
                  "ASRock B650I Lightning WiFi (mini-ITX)"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "envelope"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      36,
                      170,
                      170
                    ]
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mass-g"
                  },
                  480
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "power-w"
                  },
                  15
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "qty"
                  },
                  1
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "insert-axis"
                  },
                  {
                    "$edn": "kw",
                    "name": "none"
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "fit-class"
                  },
                  {
                    "$edn": "kw",
                    "name": "standard"
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "cpu-7700"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "name"
                  },
                  "AMD Ryzen 7 7700 (8C/16T, 65W)"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "envelope"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      8,
                      40,
                      40
                    ]
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mass-g"
                  },
                  75
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "power-w"
                  },
                  65
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "qty"
                  },
                  1
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mounts-on"
                  },
                  "mobo-b650i"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "insert-axis"
                  },
                  {
                    "$edn": "kw",
                    "name": "none"
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "fit-class"
                  },
                  {
                    "$edn": "kw",
                    "name": "fit"
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "cooler-lp"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "name"
                  },
                  "低背 CPU クーラー 37mm / 95x95 (NH-L9a-AM5 級)"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "envelope"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      37,
                      95,
                      95
                    ]
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mass-g"
                  },
                  385
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "power-w"
                  },
                  3
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "qty"
                  },
                  1
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mounts-on"
                  },
                  "cpu-7700"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "insert-axis"
                  },
                  {
                    "$edn": "kw",
                    "name": "none"
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "fit-class"
                  },
                  {
                    "$edn": "kw",
                    "name": "fit"
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "ram-ddr5"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "name"
                  },
                  "DDR5-5600 16GB UDIMM"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "envelope"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      4,
                      32,
                      134
                    ]
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mass-g"
                  },
                  35
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "power-w"
                  },
                  6
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "qty"
                  },
                  2
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mounts-on"
                  },
                  "mobo-b650i"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "insert-axis"
                  },
                  {
                    "$edn": "kw",
                    "name": "none"
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "fit-class"
                  },
                  {
                    "$edn": "kw",
                    "name": "fit"
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "ssd-m2"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "name"
                  },
                  "1TB PCIe 4.0 NVMe M.2 2280 (mobo 裏面実装)"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "envelope"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      4,
                      22,
                      80
                    ]
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mass-g"
                  },
                  8
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "power-w"
                  },
                  7
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "qty"
                  },
                  1
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mounts-on"
                  },
                  "mobo-b650i"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "insert-axis"
                  },
                  {
                    "$edn": "kw",
                    "name": "none"
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "fit-class"
                  },
                  {
                    "$edn": "kw",
                    "name": "fit"
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "riser"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "name"
                  },
                  "PCIe 5.0 x16 フレキシブルライザー 200mm"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "envelope"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      10,
                      30,
                      200
                    ]
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mass-g"
                  },
                  60
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "power-w"
                  },
                  0
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "qty"
                  },
                  1
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mounts-on"
                  },
                  "mobo-b650i"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "insert-axis"
                  },
                  {
                    "$edn": "kw",
                    "name": "none"
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "fit-class"
                  },
                  {
                    "$edn": "kw",
                    "name": "loose"
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "gpu-b70"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "name"
                  },
                  "Intel Arc Pro B70 32GB GDDR6 (dual-slot blower)"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "envelope"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      39,
                      110,
                      267
                    ]
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mass-g"
                  },
                  1050
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "power-w"
                  },
                  230
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "qty"
                  },
                  1
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mounts-on"
                  },
                  "riser"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "insert-axis"
                  },
                  {
                    "$edn": "kw",
                    "name": "x"
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "fit-class"
                  },
                  {
                    "$edn": "kw",
                    "name": "standard"
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "psu-sfx750"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "name"
                  },
                  "750W SFX 80+ Gold (ATX 3.1 / 12V-2x6)"
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "envelope"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      125,
                      63,
                      100
                    ]
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "mass-g"
                  },
                  1000
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "power-w"
                  },
                  0
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "qty"
                  },
                  1
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "insert-axis"
                  },
                  {
                    "$edn": "kw",
                    "name": "x"
                  }
                ],
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "fit-class"
                  },
                  {
                    "$edn": "kw",
                    "name": "standard"
                  }
                ]
              ]
            }
          ]
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "placements"
        },
        {
          "$edn": "vec",
          "items": [
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "ssd-m2"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "at"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      3,
                      60,
                      30
                    ]
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "mobo-b650i"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "at"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      7,
                      3,
                      3
                    ]
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "cpu-7700"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "at"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      43,
                      30,
                      30
                    ]
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "cooler-lp"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "at"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      51,
                      20,
                      20
                    ]
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "ram-ddr5"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "at"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      43,
                      130,
                      6
                    ]
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "riser"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "at"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      43,
                      130,
                      178
                    ]
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "gpu-b70"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "at"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      100,
                      3,
                      8
                    ]
                  }
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "ns": "part",
                    "name": "id"
                  },
                  "psu-sfx750"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "at"
                  },
                  {
                    "$edn": "vec",
                    "items": [
                      3,
                      3,
                      300
                    ]
                  }
                ]
              ]
            }
          ]
        }
      ]
    ]
  }
] as const;
