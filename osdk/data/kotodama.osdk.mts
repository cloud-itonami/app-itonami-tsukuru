// Auto-generated typed OSDK data definition module (.osdk.mts)
// Source EDN: cloud-itonami/app-itonami-tsukuru :: kotodama.edn
// Dual-maintenance mode: .mts is canonical; original .edn retained for lossless parity verification

export const SOURCE_METADATA = {
  "repoId": "cloud-itonami/app-itonami-tsukuru",
  "relativePath": "kotodama.edn",
  "sourceSha256": "d3bff0cd00a5b1a005ee51098eb7495c95ef1330a8e193b4c28f84dc21690285",
  "artifactKind": "data-record",
  "schemaKind": "record-map",
  "formCount": 1,
  "dualMaintenanceMode": "mts-canonical-edn-retained",
  "generatedAt": "2026-12-07T17:37:29.348Z"
} as const;

export const OSDK_OBJECT_API_NAMES = [
  "KotodamaRecord",
  "KotodamaBpmnProcessesItem"
] as const;

export const EDN_KEY_MAPPING = [
  {
    "ednKey": ":bpmn_actor_count",
    "keyKind": "keyword",
    "localName": "bpmn_actor_count",
    "osdkProperty": "bpmnActorCount",
    "occurrences": 2
  },
  {
    "ednKey": ":bpmn_processes",
    "keyKind": "keyword",
    "localName": "bpmn_processes",
    "osdkProperty": "bpmnProcesses",
    "occurrences": 1
  },
  {
    "ednKey": ":catalog_nsid",
    "keyKind": "keyword",
    "localName": "catalog_nsid",
    "osdkProperty": "catalogNsid",
    "occurrences": 1
  },
  {
    "ednKey": ":closed_session_at",
    "keyKind": "keyword",
    "localName": "closed_session_at",
    "osdkProperty": "closedSessionAt",
    "occurrences": 1
  },
  {
    "ednKey": ":cnt_process_automation",
    "keyKind": "keyword",
    "localName": "cnt_process_automation",
    "osdkProperty": "cntProcessAutomation",
    "occurrences": 1
  },
  {
    "ednKey": ":collections",
    "keyKind": "keyword",
    "localName": "collections",
    "osdkProperty": "collections",
    "occurrences": 2
  },
  {
    "ednKey": ":command_count",
    "keyKind": "keyword",
    "localName": "command_count",
    "osdkProperty": "commandCount",
    "occurrences": 2
  },
  {
    "ednKey": ":component",
    "keyKind": "keyword",
    "localName": "component",
    "osdkProperty": "component",
    "occurrences": 1
  },
  {
    "ednKey": ":contract_nsid",
    "keyKind": "keyword",
    "localName": "contract_nsid",
    "osdkProperty": "contractNsid",
    "occurrences": 2
  },
  {
    "ednKey": ":coverage",
    "keyKind": "keyword",
    "localName": "coverage",
    "osdkProperty": "coverage",
    "occurrences": 1
  },
  {
    "ednKey": ":coverage_area",
    "keyKind": "keyword",
    "localName": "coverage_area",
    "osdkProperty": "coverageArea",
    "occurrences": 1
  },
  {
    "ednKey": ":coverage_areas",
    "keyKind": "keyword",
    "localName": "coverage_areas",
    "osdkProperty": "coverageAreas",
    "occurrences": 1
  },
  {
    "ednKey": ":coverage_manifest",
    "keyKind": "keyword",
    "localName": "coverage_manifest",
    "osdkProperty": "coverageManifest",
    "occurrences": 1
  },
  {
    "ednKey": ":coverage_nsid",
    "keyKind": "keyword",
    "localName": "coverage_nsid",
    "osdkProperty": "coverageNsid",
    "occurrences": 1
  },
  {
    "ednKey": ":coverage_score",
    "keyKind": "keyword",
    "localName": "coverage_score",
    "osdkProperty": "coverageScore",
    "occurrences": 2
  },
  {
    "ednKey": ":data_paths",
    "keyKind": "keyword",
    "localName": "data_paths",
    "osdkProperty": "dataPaths",
    "occurrences": 1
  },
  {
    "ednKey": ":did",
    "keyKind": "keyword",
    "localName": "did",
    "osdkProperty": "did",
    "occurrences": 1
  },
  {
    "ednKey": ":dispatcher",
    "keyKind": "keyword",
    "localName": "dispatcher",
    "osdkProperty": "dispatcher",
    "occurrences": 1
  },
  {
    "ednKey": ":domain",
    "keyKind": "keyword",
    "localName": "domain",
    "osdkProperty": "domain",
    "occurrences": 1
  },
  {
    "ednKey": ":gates",
    "keyKind": "keyword",
    "localName": "gates",
    "osdkProperty": "gates",
    "occurrences": 2
  },
  {
    "ednKey": ":graph",
    "keyKind": "keyword",
    "localName": "graph",
    "osdkProperty": "graph",
    "occurrences": 1
  },
  {
    "ednKey": ":id",
    "keyKind": "keyword",
    "localName": "id",
    "osdkProperty": "id",
    "occurrences": 1
  },
  {
    "ednKey": ":lexicon",
    "keyKind": "keyword",
    "localName": "lexicon",
    "osdkProperty": "lexicon",
    "occurrences": 11
  },
  {
    "ednKey": ":manifest_status",
    "keyKind": "keyword",
    "localName": "manifest_status",
    "osdkProperty": "manifestStatus",
    "occurrences": 2
  },
  {
    "ednKey": ":name",
    "keyKind": "keyword",
    "localName": "name",
    "osdkProperty": "name",
    "occurrences": 1
  },
  {
    "ednKey": ":normalize_nsid",
    "keyKind": "keyword",
    "localName": "normalize_nsid",
    "osdkProperty": "normalizeNsid",
    "occurrences": 1
  },
  {
    "ednKey": ":nsid",
    "keyKind": "keyword",
    "localName": "nsid",
    "osdkProperty": "nsid",
    "occurrences": 11
  },
  {
    "ednKey": ":open_actor_dids",
    "keyKind": "keyword",
    "localName": "open_actor_dids",
    "osdkProperty": "openActorDids",
    "occurrences": 1
  },
  {
    "ednKey": ":orchestration",
    "keyKind": "keyword",
    "localName": "orchestration",
    "osdkProperty": "orchestration",
    "occurrences": 1
  },
  {
    "ednKey": ":owner_did",
    "keyKind": "keyword",
    "localName": "owner_did",
    "osdkProperty": "ownerDid",
    "occurrences": 1
  },
  {
    "ednKey": ":prepare_run_nsid",
    "keyKind": "keyword",
    "localName": "prepare_run_nsid",
    "osdkProperty": "prepareRunNsid",
    "occurrences": 1
  },
  {
    "ednKey": ":process_id",
    "keyKind": "keyword",
    "localName": "process_id",
    "osdkProperty": "processId",
    "occurrences": 11
  },
  {
    "ednKey": ":purpose",
    "keyKind": "keyword",
    "localName": "purpose",
    "osdkProperty": "purpose",
    "occurrences": 11
  },
  {
    "ednKey": ":required_capabilities",
    "keyKind": "keyword",
    "localName": "required_capabilities",
    "osdkProperty": "requiredCapabilities",
    "occurrences": 1
  },
  {
    "ednKey": ":runtime",
    "keyKind": "keyword",
    "localName": "runtime",
    "osdkProperty": "runtime",
    "occurrences": 1
  },
  {
    "ednKey": ":schema_paths",
    "keyKind": "keyword",
    "localName": "schema_paths",
    "osdkProperty": "schemaPaths",
    "occurrences": 1
  },
  {
    "ednKey": ":session_summary",
    "keyKind": "keyword",
    "localName": "session_summary",
    "osdkProperty": "sessionSummary",
    "occurrences": 1
  },
  {
    "ednKey": ":source",
    "keyKind": "keyword",
    "localName": "source",
    "osdkProperty": "source",
    "occurrences": 11
  },
  {
    "ednKey": ":status",
    "keyKind": "keyword",
    "localName": "status",
    "osdkProperty": "status",
    "occurrences": 3
  },
  {
    "ednKey": ":supplier_exchange",
    "keyKind": "keyword",
    "localName": "supplier_exchange",
    "osdkProperty": "supplierExchange",
    "occurrences": 1
  },
  {
    "ednKey": ":supported_formats",
    "keyKind": "keyword",
    "localName": "supported_formats",
    "osdkProperty": "supportedFormats",
    "occurrences": 1
  },
  {
    "ednKey": ":tsukuru_cnt",
    "keyKind": "keyword",
    "localName": "tsukuru_cnt",
    "osdkProperty": "tsukuruCnt",
    "occurrences": 1
  },
  {
    "ednKey": ":validate_nsid",
    "keyKind": "keyword",
    "localName": "validate_nsid",
    "osdkProperty": "validateNsid",
    "occurrences": 1
  },
  {
    "ednKey": ":validate_run_nsid",
    "keyKind": "keyword",
    "localName": "validate_run_nsid",
    "osdkProperty": "validateRunNsid",
    "occurrences": 1
  },
  {
    "ednKey": ":validation_blockers",
    "keyKind": "keyword",
    "localName": "validation_blockers",
    "osdkProperty": "validationBlockers",
    "occurrences": 1
  },
  {
    "ednKey": ":worker",
    "keyKind": "keyword",
    "localName": "worker",
    "osdkProperty": "worker",
    "occurrences": 1
  }
] as const;

export const EDN_TAGGED_VALUES = [] as const;

export const OSDK_SEED_RECORDS = [
  {
    "objectApiName": "KotodamaRecord",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#root",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#root",
      "component": "{\":id\":\"etzhayyim-project-tsukuru\",\":name\":\"Tsukuru Manufacturing\",\":domain\":\"tsukuru.etzhayyim.com\",\":did\":\"did:web:tsukuru.etzhayyim.com\",\":runtime\":\"k8s-langserver\",\":owner_did\":\"did:web:tsukuru.etzhayyim.com\",\":status\":\"production\"}",
      "orchestration": "{\":dispatcher\":\"bpmn-dispatcher\",\":worker\":\"kotodama.worker_api\",\":graph\":\"risingwave\",\":coverage_manifest\":\"../../70-tools/config/bpmn-coverage-manifest.json\",\":coverage_area\":\"tsukuru-euv\",\":coverage_areas\":[\"tsukuru-euv\",\"tsukuru-cnt\"]}",
      "bpmnProcesses": "[{\":process_id\":\"tsukuru_euv_lithography_manufacturing_flow\",\":nsid\":\"com.etzhayyim.apps.tsukuru.euv.designManufacturingFlow\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/euv-lithography-manufacturing-flow.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/euv/designManufacturingFlow.json\",\":purpose\":\"Design EUV lithography manufacturing phases, CAD/CAM handoff gates, and supplier exchange envelope.\"},{\":process_id\":\"tsukuru_normalize_supplier_exchange_package\",\":nsid\":\"com.etzhayyim.apps.tsukuru.supplierExchange.normalizePackage\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/normalize-supplier-exchange-package.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/supplierExchange/normalizePackage.json\",\":purpose\":\"Normalize supplier-facing AutoCAD, Fusion 360, neutral CAD, and RFQ artifacts.\"},{\":process_id\":\"tsukuru_validate_supplier_exchange_package\",\":nsid\":\"com.etzhayyim.apps.tsukuru.supplierExchange.validatePackage\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/validate-supplier-exchange-package.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/supplierExchange/validatePackage.json\",\":purpose\":\"Validate EUV supplier exchange readiness and return ready/blockers without writing records.\"},{\":process_id\":\"tsukuru_prepare_euv_order_package\",\":nsid\":\"com.etzhayyim.apps.tsukuru.euv.prepareOrderPackage\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/prepare-euv-order-package.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/euv/prepareOrderPackage.json\",\":purpose\":\"Compose EUV manufacturing flow and supplier exchange package for direct API or BPMN callers.\"},{\":process_id\":\"tsukuru_get_euv_implementation_coverage\",\":nsid\":\"com.etzhayyim.apps.tsukuru.euv.getImplementationCoverage\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/get-euv-implementation-coverage.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/euv/getImplementationCoverage.json\",\":purpose\":\"Report EUV implementation coverage manifest, score, checks, and required capabilities.\"},{\":process_id\":\"tsukuru_cnt_fiber_manufacturing_flow\",\":nsid\":\"com.etzhayyim.apps.tsukuru.cnt.designManufacturingFlow\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/cnt-fiber-manufacturing-flow.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/designManufacturingFlow.json\",\":purpose\":\"Design integrated CNT/CNT fiber manufacturing stages from feedstock intake through release metrology.\"},{\":process_id\":\"tsukuru_cnt_automation_plan\",\":nsid\":\"com.etzhayyim.apps.tsukuru.cnt.planAutomation\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/cnt-automation-plan.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/planAutomation.json\",\":purpose\":\"Plan MES, SCADA, PLC, QMS, EHS, and open-signal automation for CNT/CNT fiber production.\"},{\":process_id\":\"tsukuru_prepare_cnt_order_package\",\":nsid\":\"com.etzhayyim.apps.tsukuru.cnt.prepareOrderPackage\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/prepare-cnt-order-package.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/prepareOrderPackage.json\",\":purpose\":\"Compose CNT flow, automation plan, and supplier exchange package for manufacturing order handoff.\"},{\":process_id\":\"tsukuru_get_cnt_automation_coverage\",\":nsid\":\"com.etzhayyim.apps.tsukuru.cnt.getAutomationCoverage\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/get-cnt-automation-coverage.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/getAutomationCoverage.json\",\":purpose\":\"Report CNT process automation coverage, open actor bindings, collections, and gates.\"},{\":process_id\":\"tsukuru_prepare_cnt_run_package\",\":nsid\":\"com.etzhayyim.apps.tsukuru.cnt.prepareRunPackage\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/prepare-cnt-run-package.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/prepareRunPackage.json\",\":purpose\":\"Prepare machine-readable CNT run data for MES, SCADA, PLC, QMS, equipment binding, telemetry, and approvals.\"},{\":process_id\":\"tsukuru_validate_cnt_run_package\",\":nsid\":\"com.etzhayyim.apps.tsukuru.cnt.validateRunPackage\",\":source\":\"../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/validate-cnt-run-package.bpmn\",\":lexicon\":\"../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/validateRunPackage.json\",\":purpose\":\"Validate CNT execution readiness with equipment, telemetry, EHS interlock, approval, release target, and dry-run checks.\"}]",
      "cntProcessAutomation": "{\":status\":\"process-catalog-run-package-validation-present\",\":coverage_nsid\":\"com.etzhayyim.apps.tsukuru.cnt.getAutomationCoverage\",\":catalog_nsid\":\"com.etzhayyim.apps.tsukuru.cnt.getProcessCatalog\",\":prepare_run_nsid\":\"com.etzhayyim.apps.tsukuru.cnt.prepareRunPackage\",\":validate_run_nsid\":\"com.etzhayyim.apps.tsukuru.cnt.validateRunPackage\",\":schema_paths\":[\"../../00-contracts/schemas/tsukuru-cnt-process-catalog.schema.json\",\"../../00-contracts/schemas/tsukuru-cnt-run-package.schema.json\",\"../../00-contracts/schemas/tsukuru-cnt-run-validation.schema.json\"],\":data_paths\":[\"../../00-contracts/catalogs/com/etzhayyim/tsukuru/cnt/process-catalog.v1.json\",\"../../00-contracts/examples/com/etzhayyim/tsukuru/cnt/run-package.example.v1.json\",\"../../00-contracts/examples/com/etzhayyim/tsukuru/cnt/run-validation.example.v1.json\"],\":collections\":[\"com.etzhayyim.apps.tsukuru.cntManufacturingFlow\",\"com.etzhayyim.apps.tsukuru.cntAutomationPlan\",\"com.etzhayyim.apps.tsukuru.cntProcessCatalog\",\"com.etzhayyim.apps.tsukuru.cntRunPackage\",\"com.etzhayyim.apps.tsukuru.cntRunValidation\"],\":open_actor_dids\":[\"did:web:open-chemicals-management.etzhayyim.com\",\"did:web:open-critical-minerals.etzhayyim.com\",\"did:web:open-ai-supply-chain.etzhayyim.com\",\"did:web:open-hs.etzhayyim.com\",\"did:web:open-commodity-trade.etzhayyim.com\",\"did:web:open-cbam-embedded.etzhayyim.com\",\"did:web:open-carbon-tax.etzhayyim.com\"]}",
      "supplierExchange": "{\":status\":\"bpmn-and-xrpc-present\",\":normalize_nsid\":\"com.etzhayyim.apps.tsukuru.supplierExchange.normalizePackage\",\":validate_nsid\":\"com.etzhayyim.apps.tsukuru.supplierExchange.validatePackage\",\":collections\":[\"com.etzhayyim.apps.tsukuru.euvManufacturingFlow\",\"com.etzhayyim.apps.tsukuru.supplierExchangePackage\"],\":required_capabilities\":[\"supplier-package-validation\",\"autocad-reference-handoff\",\"fusion360-reference-handoff\",\"alibaba-style-rfq-envelope\",\"euv-overlay-requirement\",\"cleanroom-requirement\"],\":supported_formats\":[\"autocad-dwg-reference\",\"autocad-dxf\",\"fusion360-archive-reference\",\"fusion360-assembly-archive-reference\",\"step\",\"iges\",\"gltf\",\"tsukuru-alibaba-supplier-rfq-json\"],\":validation_blockers\":[\"missing-design-artifacts\",\"missing-autocad-reference\",\"missing-fusion360-reference\",\"missing-alibaba-style-rfq-envelope\",\"missing-overlay-nm-requirement\",\"missing-cleanroom-requirement\"]}",
      "coverage": "{\":contract_nsid\":\"com.etzhayyim.apps.tsukuru.euv.getImplementationCoverage\",\":manifest_status\":\"complete\",\":bpmn_actor_count\":5,\":command_count\":5,\":coverage_score\":1,\":gates\":[\"pnpm --silent lint:bpmn:coverage:json\",\"pnpm --silent lint:bpmn:worker-tasks:json\",\"pnpm lint:nsid:exists\",\"pnpm exec vitest run 60-apps/etzhayyim-project-tsukuru/appview/tsukuru-tsukr8u0/src/app.test.ts\"],\":tsukuru_cnt\":{\":contract_nsid\":\"com.etzhayyim.apps.tsukuru.cnt.getAutomationCoverage\",\":manifest_status\":\"complete\",\":bpmn_actor_count\":6,\":command_count\":7,\":coverage_score\":1,\":closed_session_at\":\"2026-05-08T13:05:00+09:00\",\":session_summary\":\"CNT/CNT fiber process integration now covers BPMN, XRPC, graph migration, process/equipment catalog data, schemas, run package generation, and execution pre-validation dry-run.\",\":gates\":[\"pnpm --dir 60-apps/etzhayyim-project-tsukuru/appview/tsukuru-tsukr8u0 exec vitest run src/app.test.ts\",\"pnpm lint:bpmn:coverage:json\",\"pnpm lint:bpmn:lexicon-contract\",\"pnpm lint:bpmn:structural\",\"pnpm --silent lint:bpmn:worker-tasks:json\",\"pnpm lint:nsid:exists\"]}}"
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[0]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[0]",
      "processId": "tsukuru_euv_lithography_manufacturing_flow",
      "nsid": "com.etzhayyim.apps.tsukuru.euv.designManufacturingFlow",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/euv-lithography-manufacturing-flow.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/euv/designManufacturingFlow.json",
      "purpose": "Design EUV lithography manufacturing phases, CAD/CAM handoff gates, and supplier exchange envelope."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[1]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[1]",
      "processId": "tsukuru_normalize_supplier_exchange_package",
      "nsid": "com.etzhayyim.apps.tsukuru.supplierExchange.normalizePackage",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/normalize-supplier-exchange-package.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/supplierExchange/normalizePackage.json",
      "purpose": "Normalize supplier-facing AutoCAD, Fusion 360, neutral CAD, and RFQ artifacts."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[2]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[2]",
      "processId": "tsukuru_validate_supplier_exchange_package",
      "nsid": "com.etzhayyim.apps.tsukuru.supplierExchange.validatePackage",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/validate-supplier-exchange-package.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/supplierExchange/validatePackage.json",
      "purpose": "Validate EUV supplier exchange readiness and return ready/blockers without writing records."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[3]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[3]",
      "processId": "tsukuru_prepare_euv_order_package",
      "nsid": "com.etzhayyim.apps.tsukuru.euv.prepareOrderPackage",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/prepare-euv-order-package.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/euv/prepareOrderPackage.json",
      "purpose": "Compose EUV manufacturing flow and supplier exchange package for direct API or BPMN callers."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[4]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[4]",
      "processId": "tsukuru_get_euv_implementation_coverage",
      "nsid": "com.etzhayyim.apps.tsukuru.euv.getImplementationCoverage",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/get-euv-implementation-coverage.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/euv/getImplementationCoverage.json",
      "purpose": "Report EUV implementation coverage manifest, score, checks, and required capabilities."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[5]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[5]",
      "processId": "tsukuru_cnt_fiber_manufacturing_flow",
      "nsid": "com.etzhayyim.apps.tsukuru.cnt.designManufacturingFlow",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/cnt-fiber-manufacturing-flow.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/designManufacturingFlow.json",
      "purpose": "Design integrated CNT/CNT fiber manufacturing stages from feedstock intake through release metrology."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[6]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[6]",
      "processId": "tsukuru_cnt_automation_plan",
      "nsid": "com.etzhayyim.apps.tsukuru.cnt.planAutomation",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/cnt-automation-plan.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/planAutomation.json",
      "purpose": "Plan MES, SCADA, PLC, QMS, EHS, and open-signal automation for CNT/CNT fiber production."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[7]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[7]",
      "processId": "tsukuru_prepare_cnt_order_package",
      "nsid": "com.etzhayyim.apps.tsukuru.cnt.prepareOrderPackage",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/prepare-cnt-order-package.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/prepareOrderPackage.json",
      "purpose": "Compose CNT flow, automation plan, and supplier exchange package for manufacturing order handoff."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[8]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[8]",
      "processId": "tsukuru_get_cnt_automation_coverage",
      "nsid": "com.etzhayyim.apps.tsukuru.cnt.getAutomationCoverage",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/get-cnt-automation-coverage.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/getAutomationCoverage.json",
      "purpose": "Report CNT process automation coverage, open actor bindings, collections, and gates."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[9]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[9]",
      "processId": "tsukuru_prepare_cnt_run_package",
      "nsid": "com.etzhayyim.apps.tsukuru.cnt.prepareRunPackage",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/prepare-cnt-run-package.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/prepareRunPackage.json",
      "purpose": "Prepare machine-readable CNT run data for MES, SCADA, PLC, QMS, equipment binding, telemetry, and approvals."
    }
  },
  {
    "objectApiName": "KotodamaBpmnProcessesItem",
    "record": {
      "recordId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[10]",
      "artifactId": "cloud-itonami/app-itonami-tsukuru::kotodama.edn",
      "title": "cloud-itonami/app-itonami-tsukuru::kotodama.edn#:bpmn_processes[10]",
      "processId": "tsukuru_validate_cnt_run_package",
      "nsid": "com.etzhayyim.apps.tsukuru.cnt.validateRunPackage",
      "source": "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/validate-cnt-run-package.bpmn",
      "lexicon": "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/validateRunPackage.json",
      "purpose": "Validate CNT execution readiness with equipment, telemetry, EHS interlock, approval, release target, and dry-run checks."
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
          "name": "component"
        },
        {
          "$edn": "map",
          "entries": [
            [
              {
                "$edn": "kw",
                "name": "id"
              },
              "etzhayyim-project-tsukuru"
            ],
            [
              {
                "$edn": "kw",
                "name": "name"
              },
              "Tsukuru Manufacturing"
            ],
            [
              {
                "$edn": "kw",
                "name": "domain"
              },
              "tsukuru.etzhayyim.com"
            ],
            [
              {
                "$edn": "kw",
                "name": "did"
              },
              "did:web:tsukuru.etzhayyim.com"
            ],
            [
              {
                "$edn": "kw",
                "name": "runtime"
              },
              "k8s-langserver"
            ],
            [
              {
                "$edn": "kw",
                "name": "owner_did"
              },
              "did:web:tsukuru.etzhayyim.com"
            ],
            [
              {
                "$edn": "kw",
                "name": "status"
              },
              "production"
            ]
          ]
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "orchestration"
        },
        {
          "$edn": "map",
          "entries": [
            [
              {
                "$edn": "kw",
                "name": "dispatcher"
              },
              "bpmn-dispatcher"
            ],
            [
              {
                "$edn": "kw",
                "name": "worker"
              },
              "kotodama.worker_api"
            ],
            [
              {
                "$edn": "kw",
                "name": "graph"
              },
              "risingwave"
            ],
            [
              {
                "$edn": "kw",
                "name": "coverage_manifest"
              },
              "../../70-tools/config/bpmn-coverage-manifest.json"
            ],
            [
              {
                "$edn": "kw",
                "name": "coverage_area"
              },
              "tsukuru-euv"
            ],
            [
              {
                "$edn": "kw",
                "name": "coverage_areas"
              },
              {
                "$edn": "vec",
                "items": [
                  "tsukuru-euv",
                  "tsukuru-cnt"
                ]
              }
            ]
          ]
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "bpmn_processes"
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
                    "name": "process_id"
                  },
                  "tsukuru_euv_lithography_manufacturing_flow"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.euv.designManufacturingFlow"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/euv-lithography-manufacturing-flow.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/euv/designManufacturingFlow.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Design EUV lithography manufacturing phases, CAD/CAM handoff gates, and supplier exchange envelope."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_normalize_supplier_exchange_package"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.supplierExchange.normalizePackage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/normalize-supplier-exchange-package.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/supplierExchange/normalizePackage.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Normalize supplier-facing AutoCAD, Fusion 360, neutral CAD, and RFQ artifacts."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_validate_supplier_exchange_package"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.supplierExchange.validatePackage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/validate-supplier-exchange-package.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/supplierExchange/validatePackage.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Validate EUV supplier exchange readiness and return ready/blockers without writing records."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_prepare_euv_order_package"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.euv.prepareOrderPackage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/prepare-euv-order-package.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/euv/prepareOrderPackage.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Compose EUV manufacturing flow and supplier exchange package for direct API or BPMN callers."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_get_euv_implementation_coverage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.euv.getImplementationCoverage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/get-euv-implementation-coverage.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/euv/getImplementationCoverage.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Report EUV implementation coverage manifest, score, checks, and required capabilities."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_cnt_fiber_manufacturing_flow"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.cnt.designManufacturingFlow"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/cnt-fiber-manufacturing-flow.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/designManufacturingFlow.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Design integrated CNT/CNT fiber manufacturing stages from feedstock intake through release metrology."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_cnt_automation_plan"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.cnt.planAutomation"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/cnt-automation-plan.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/planAutomation.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Plan MES, SCADA, PLC, QMS, EHS, and open-signal automation for CNT/CNT fiber production."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_prepare_cnt_order_package"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.cnt.prepareOrderPackage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/prepare-cnt-order-package.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/prepareOrderPackage.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Compose CNT flow, automation plan, and supplier exchange package for manufacturing order handoff."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_get_cnt_automation_coverage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.cnt.getAutomationCoverage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/get-cnt-automation-coverage.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/getAutomationCoverage.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Report CNT process automation coverage, open actor bindings, collections, and gates."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_prepare_cnt_run_package"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.cnt.prepareRunPackage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/prepare-cnt-run-package.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/prepareRunPackage.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Prepare machine-readable CNT run data for MES, SCADA, PLC, QMS, equipment binding, telemetry, and approvals."
                ]
              ]
            },
            {
              "$edn": "map",
              "entries": [
                [
                  {
                    "$edn": "kw",
                    "name": "process_id"
                  },
                  "tsukuru_validate_cnt_run_package"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "nsid"
                  },
                  "com.etzhayyim.apps.tsukuru.cnt.validateRunPackage"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "source"
                  },
                  "../../etzhayyim-root/00-contracts/bpmn/com/etzhayyim/tsukuru/validate-cnt-run-package.bpmn"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "lexicon"
                  },
                  "../../00-contracts/lexicons/com/etzhayyim/apps/tsukuru/cnt/validateRunPackage.json"
                ],
                [
                  {
                    "$edn": "kw",
                    "name": "purpose"
                  },
                  "Validate CNT execution readiness with equipment, telemetry, EHS interlock, approval, release target, and dry-run checks."
                ]
              ]
            }
          ]
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "cnt_process_automation"
        },
        {
          "$edn": "map",
          "entries": [
            [
              {
                "$edn": "kw",
                "name": "status"
              },
              "process-catalog-run-package-validation-present"
            ],
            [
              {
                "$edn": "kw",
                "name": "coverage_nsid"
              },
              "com.etzhayyim.apps.tsukuru.cnt.getAutomationCoverage"
            ],
            [
              {
                "$edn": "kw",
                "name": "catalog_nsid"
              },
              "com.etzhayyim.apps.tsukuru.cnt.getProcessCatalog"
            ],
            [
              {
                "$edn": "kw",
                "name": "prepare_run_nsid"
              },
              "com.etzhayyim.apps.tsukuru.cnt.prepareRunPackage"
            ],
            [
              {
                "$edn": "kw",
                "name": "validate_run_nsid"
              },
              "com.etzhayyim.apps.tsukuru.cnt.validateRunPackage"
            ],
            [
              {
                "$edn": "kw",
                "name": "schema_paths"
              },
              {
                "$edn": "vec",
                "items": [
                  "../../00-contracts/schemas/tsukuru-cnt-process-catalog.schema.json",
                  "../../00-contracts/schemas/tsukuru-cnt-run-package.schema.json",
                  "../../00-contracts/schemas/tsukuru-cnt-run-validation.schema.json"
                ]
              }
            ],
            [
              {
                "$edn": "kw",
                "name": "data_paths"
              },
              {
                "$edn": "vec",
                "items": [
                  "../../00-contracts/catalogs/com/etzhayyim/tsukuru/cnt/process-catalog.v1.json",
                  "../../00-contracts/examples/com/etzhayyim/tsukuru/cnt/run-package.example.v1.json",
                  "../../00-contracts/examples/com/etzhayyim/tsukuru/cnt/run-validation.example.v1.json"
                ]
              }
            ],
            [
              {
                "$edn": "kw",
                "name": "collections"
              },
              {
                "$edn": "vec",
                "items": [
                  "com.etzhayyim.apps.tsukuru.cntManufacturingFlow",
                  "com.etzhayyim.apps.tsukuru.cntAutomationPlan",
                  "com.etzhayyim.apps.tsukuru.cntProcessCatalog",
                  "com.etzhayyim.apps.tsukuru.cntRunPackage",
                  "com.etzhayyim.apps.tsukuru.cntRunValidation"
                ]
              }
            ],
            [
              {
                "$edn": "kw",
                "name": "open_actor_dids"
              },
              {
                "$edn": "vec",
                "items": [
                  "did:web:open-chemicals-management.etzhayyim.com",
                  "did:web:open-critical-minerals.etzhayyim.com",
                  "did:web:open-ai-supply-chain.etzhayyim.com",
                  "did:web:open-hs.etzhayyim.com",
                  "did:web:open-commodity-trade.etzhayyim.com",
                  "did:web:open-cbam-embedded.etzhayyim.com",
                  "did:web:open-carbon-tax.etzhayyim.com"
                ]
              }
            ]
          ]
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "supplier_exchange"
        },
        {
          "$edn": "map",
          "entries": [
            [
              {
                "$edn": "kw",
                "name": "status"
              },
              "bpmn-and-xrpc-present"
            ],
            [
              {
                "$edn": "kw",
                "name": "normalize_nsid"
              },
              "com.etzhayyim.apps.tsukuru.supplierExchange.normalizePackage"
            ],
            [
              {
                "$edn": "kw",
                "name": "validate_nsid"
              },
              "com.etzhayyim.apps.tsukuru.supplierExchange.validatePackage"
            ],
            [
              {
                "$edn": "kw",
                "name": "collections"
              },
              {
                "$edn": "vec",
                "items": [
                  "com.etzhayyim.apps.tsukuru.euvManufacturingFlow",
                  "com.etzhayyim.apps.tsukuru.supplierExchangePackage"
                ]
              }
            ],
            [
              {
                "$edn": "kw",
                "name": "required_capabilities"
              },
              {
                "$edn": "vec",
                "items": [
                  "supplier-package-validation",
                  "autocad-reference-handoff",
                  "fusion360-reference-handoff",
                  "alibaba-style-rfq-envelope",
                  "euv-overlay-requirement",
                  "cleanroom-requirement"
                ]
              }
            ],
            [
              {
                "$edn": "kw",
                "name": "supported_formats"
              },
              {
                "$edn": "vec",
                "items": [
                  "autocad-dwg-reference",
                  "autocad-dxf",
                  "fusion360-archive-reference",
                  "fusion360-assembly-archive-reference",
                  "step",
                  "iges",
                  "gltf",
                  "tsukuru-alibaba-supplier-rfq-json"
                ]
              }
            ],
            [
              {
                "$edn": "kw",
                "name": "validation_blockers"
              },
              {
                "$edn": "vec",
                "items": [
                  "missing-design-artifacts",
                  "missing-autocad-reference",
                  "missing-fusion360-reference",
                  "missing-alibaba-style-rfq-envelope",
                  "missing-overlay-nm-requirement",
                  "missing-cleanroom-requirement"
                ]
              }
            ]
          ]
        }
      ],
      [
        {
          "$edn": "kw",
          "name": "coverage"
        },
        {
          "$edn": "map",
          "entries": [
            [
              {
                "$edn": "kw",
                "name": "contract_nsid"
              },
              "com.etzhayyim.apps.tsukuru.euv.getImplementationCoverage"
            ],
            [
              {
                "$edn": "kw",
                "name": "manifest_status"
              },
              "complete"
            ],
            [
              {
                "$edn": "kw",
                "name": "bpmn_actor_count"
              },
              5
            ],
            [
              {
                "$edn": "kw",
                "name": "command_count"
              },
              5
            ],
            [
              {
                "$edn": "kw",
                "name": "coverage_score"
              },
              1
            ],
            [
              {
                "$edn": "kw",
                "name": "gates"
              },
              {
                "$edn": "vec",
                "items": [
                  "pnpm --silent lint:bpmn:coverage:json",
                  "pnpm --silent lint:bpmn:worker-tasks:json",
                  "pnpm lint:nsid:exists",
                  "pnpm exec vitest run 60-apps/etzhayyim-project-tsukuru/appview/tsukuru-tsukr8u0/src/app.test.ts"
                ]
              }
            ],
            [
              {
                "$edn": "kw",
                "name": "tsukuru_cnt"
              },
              {
                "$edn": "map",
                "entries": [
                  [
                    {
                      "$edn": "kw",
                      "name": "contract_nsid"
                    },
                    "com.etzhayyim.apps.tsukuru.cnt.getAutomationCoverage"
                  ],
                  [
                    {
                      "$edn": "kw",
                      "name": "manifest_status"
                    },
                    "complete"
                  ],
                  [
                    {
                      "$edn": "kw",
                      "name": "bpmn_actor_count"
                    },
                    6
                  ],
                  [
                    {
                      "$edn": "kw",
                      "name": "command_count"
                    },
                    7
                  ],
                  [
                    {
                      "$edn": "kw",
                      "name": "coverage_score"
                    },
                    1
                  ],
                  [
                    {
                      "$edn": "kw",
                      "name": "closed_session_at"
                    },
                    "2026-05-08T13:05:00+09:00"
                  ],
                  [
                    {
                      "$edn": "kw",
                      "name": "session_summary"
                    },
                    "CNT/CNT fiber process integration now covers BPMN, XRPC, graph migration, process/equipment catalog data, schemas, run package generation, and execution pre-validation dry-run."
                  ],
                  [
                    {
                      "$edn": "kw",
                      "name": "gates"
                    },
                    {
                      "$edn": "vec",
                      "items": [
                        "pnpm --dir 60-apps/etzhayyim-project-tsukuru/appview/tsukuru-tsukr8u0 exec vitest run src/app.test.ts",
                        "pnpm lint:bpmn:coverage:json",
                        "pnpm lint:bpmn:lexicon-contract",
                        "pnpm lint:bpmn:structural",
                        "pnpm --silent lint:bpmn:worker-tasks:json",
                        "pnpm lint:nsid:exists"
                      ]
                    }
                  ]
                ]
              }
            ]
          ]
        }
      ]
    ]
  }
] as const;
