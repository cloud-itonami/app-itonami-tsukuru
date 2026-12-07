// Auto-generated Palantir OSDK (@osdk/maker) ontology for cloud-itonami/app-itonami-tsukuru
// Source: EDN-to-Palantir-OSDK (.mts) converter (Kanji Item #655)
// Dual-maintenance mode: .mts is canonical; original .edn retained until repo cutover
import {
  defineCreateObjectAction,
  defineLink,
  defineModifyObjectAction,
  defineObject,
} from "@osdk/maker";

const string = { type: "string" } as const;
const integer = { type: "integer" } as const;
const double = { type: "double" } as const;
const boolean = { type: "boolean" } as const;

export const ednArtifactIndex = defineObject({
  apiName: "EdnArtifactIndex",
  displayName: "EDN Artifact Index",
  pluralDisplayName: "EDN Artifact Indices",
  primaryKeyPropertyApiName: "artifactId",
  titlePropertyApiName: "relativePath",
  properties: {
    artifactId: string,
    repoId: string,
    relativePath: string,
    sourceSha256: string,
    schemaKind: string,
    dualMaintenanceMode: string,
  },
});

// Source: README.edn (namespace: README)
export const objReadmeRecord = defineObject({
  apiName: "ReadmeRecord",
  displayName: "Readme Record",
  pluralDisplayName: "Readme Records",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    schema: string, // :schema
    name: string, // :name
    kind: string, // :kind
    canonicalMetadata: string, // :canonical-metadata
  },
});

// Source: kotodama.edn (namespace: kotodama)
export const objKotodamaRecord = defineObject({
  apiName: "KotodamaRecord",
  displayName: "Kotodama Record",
  pluralDisplayName: "Kotodama Records",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    component: string, // :component
    orchestration: string, // :orchestration
    bpmnProcesses: string, // :bpmn_processes
    cntProcessAutomation: string, // :cnt_process_automation
    supplierExchange: string, // :supplier_exchange
    coverage: string, // :coverage
  },
});

// Source: kotodama.edn (namespace: :bpmn_processes)
export const objKotodamaBpmnProcessesItem = defineObject({
  apiName: "KotodamaBpmnProcessesItem",
  displayName: "Kotodama :bpmn_processes Item",
  pluralDisplayName: "Kotodama :bpmn_processes Items",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    processId: string, // :process_id
    nsid: string, // :nsid
    source: string, // :source
    lexicon: string, // :lexicon
    purpose: string, // :purpose
  },
});

// Source: migration.edn (namespace: migration)
export const objMigrationRecord = defineObject({
  apiName: "MigrationRecord",
  displayName: "Migration Record",
  pluralDisplayName: "Migration Records",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    schema: string, // :schema
    source: string, // :source
    destination: string, // :destination
    identity: string, // :identity
  },
});

// Source: products/mk1-sandwich.edn (namespace: product)
export const objProductsMk1SandwichRecord = defineObject({
  apiName: "ProductsMk1SandwichRecord",
  displayName: "ProductsMk1Sandwich Record",
  pluralDisplayName: "ProductsMk1Sandwich Records",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    productId: string, // :product/id
    productName: string, // :product/name
    productFulfillmentMode: string, // :product/fulfillment-mode
    wallMm: integer, // :wall-mm
    parts: string, // :parts
    placements: string, // :placements
  },
});

// Source: products/mk1-sandwich.edn (namespace: :parts)
export const objProductsMk1SandwichPartsItem = defineObject({
  apiName: "ProductsMk1SandwichPartsItem",
  displayName: "ProductsMk1Sandwich :parts Item",
  pluralDisplayName: "ProductsMk1Sandwich :parts Items",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    partId: string, // :part/id
    partName: string, // :part/name
    partEnvelope: string, // :part/envelope
    partMassG: integer, // :part/mass-g
    partPowerW: integer, // :part/power-w
    partQty: integer, // :part/qty
    partInsertAxis: string, // :part/insert-axis
    partFitClass: string, // :part/fit-class
    partMountsOn: string, // :part/mounts-on
  },
});

// Source: products/mk1-sandwich.edn (namespace: :placements)
export const objProductsMk1SandwichPlacementsItem = defineObject({
  apiName: "ProductsMk1SandwichPlacementsItem",
  displayName: "ProductsMk1Sandwich :placements Item",
  pluralDisplayName: "ProductsMk1Sandwich :placements Items",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    partId: string, // :part/id
    at: string, // :at
  },
});

// Source: status/last-sim-decl-tick.edn (namespace: last-sim-decl-tick)
export const objStatusLastSimDeclTickEntry = defineObject({
  apiName: "StatusLastSimDeclTickEntry",
  displayName: "StatusLastSimDeclTick Entry",
  pluralDisplayName: "StatusLastSimDeclTick Entries",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    at: string, // :at
    product: string, // :product
    passed: boolean, // :passed?
    findings: integer, // :findings
    kinds: string, // :kinds
  },
});

// Source: status/review-ledger.edn (namespace: review-ledger)
export const objStatusReviewLedgerEntry = defineObject({
  apiName: "StatusReviewLedgerEntry",
  displayName: "StatusReviewLedger Entry",
  pluralDisplayName: "StatusReviewLedger Entries",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    at: string, // :at
    product: string, // :product
    verdict: string, // :verdict
    reason: string, // :reason
  },
});

// Source: status/rfq-queue.edn (namespace: rfq-queue)
export const objStatusRfqQueueRecord = defineObject({
  apiName: "StatusRfqQueueRecord",
  displayName: "StatusRfqQueue Record",
  pluralDisplayName: "StatusRfqQueue Records",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    at: string, // :at
    product: string, // :product
    fulfillmentMode: string, // :fulfillment-mode
    bomSummary: string, // :bom-summary
    recordKind: string, // :record-kind
    status: string, // :status
  },
});

// Source: status/sim-ledger.edn (namespace: sim-ledger)
export const objStatusSimLedgerEntry = defineObject({
  apiName: "StatusSimLedgerEntry",
  displayName: "StatusSimLedger Entry",
  pluralDisplayName: "StatusSimLedger Entries",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "title",
  properties: {
    recordId: string, // :osdk/record-id
    artifactId: string, // :osdk/artifact-id
    title: string, // :osdk/title
    at: string, // :at
    product: string, // :product
    passed: boolean, // :passed?
    findings: integer, // :findings
    kinds: string, // :kinds
  },
});

// ── Directed Links (11) ─────────────────────────────────
export const link1 = defineLink({
  apiName: "artifact-to-readme-record-1",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsReadmeRecord" } },
  toMany: { object: objReadmeRecord, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link2 = defineLink({
  apiName: "artifact-to-kotodama-record-2",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsKotodamaRecord" } },
  toMany: { object: objKotodamaRecord, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link3 = defineLink({
  apiName: "artifact-to-kotodama-bpmn-processes-item-3",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsKotodamaBpmnProcessesItem" } },
  toMany: { object: objKotodamaBpmnProcessesItem, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link4 = defineLink({
  apiName: "artifact-to-migration-record-4",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsMigrationRecord" } },
  toMany: { object: objMigrationRecord, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link5 = defineLink({
  apiName: "artifact-to-products-mk1-sandwich-record-5",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsProductsMk1SandwichRecord" } },
  toMany: { object: objProductsMk1SandwichRecord, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link6 = defineLink({
  apiName: "artifact-to-products-mk1-sandwich-parts-item-6",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsProductsMk1SandwichPartsItem" } },
  toMany: { object: objProductsMk1SandwichPartsItem, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link7 = defineLink({
  apiName: "artifact-to-products-mk1-sandwich-placements-item-7",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsProductsMk1SandwichPlacementsItem" } },
  toMany: { object: objProductsMk1SandwichPlacementsItem, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link8 = defineLink({
  apiName: "artifact-to-status-last-sim-decl-tick-entry-8",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsStatusLastSimDeclTickEntry" } },
  toMany: { object: objStatusLastSimDeclTickEntry, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link9 = defineLink({
  apiName: "artifact-to-status-review-ledger-entry-9",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsStatusReviewLedgerEntry" } },
  toMany: { object: objStatusReviewLedgerEntry, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link10 = defineLink({
  apiName: "artifact-to-status-rfq-queue-record-10",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsStatusRfqQueueRecord" } },
  toMany: { object: objStatusRfqQueueRecord, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});
export const link11 = defineLink({
  apiName: "artifact-to-status-sim-ledger-entry-11",
  one: { object: ednArtifactIndex, metadata: { apiName: "itemsStatusSimLedgerEntry" } },
  toMany: { object: objStatusSimLedgerEntry, metadata: { apiName: "sourceArtifact" } },
  manyForeignKeyProperty: "artifactId",
});

// ── Typed OSDK Actions ─────────────────────────────────────────────
export const registerEdnArtifactIndex = defineCreateObjectAction({
  objectType: ednArtifactIndex,
  apiName: "register-edn-artifact-index",
  displayName: "Register EDN Artifact Index",
  primaryKeyOption: "userInput",
});
export const createReadmeRecord = defineCreateObjectAction({
  objectType: objReadmeRecord,
  apiName: "create-readme-record",
  displayName: "Create Readme Record",
  primaryKeyOption: "userInput",
});
export const modifyReadmeRecord = defineModifyObjectAction({
  objectType: objReadmeRecord,
  apiName: "modify-readme-record",
  displayName: "Modify Readme Record",
});
export const createKotodamaRecord = defineCreateObjectAction({
  objectType: objKotodamaRecord,
  apiName: "create-kotodama-record",
  displayName: "Create Kotodama Record",
  primaryKeyOption: "userInput",
});
export const modifyKotodamaRecord = defineModifyObjectAction({
  objectType: objKotodamaRecord,
  apiName: "modify-kotodama-record",
  displayName: "Modify Kotodama Record",
});
export const createKotodamaBpmnProcessesItem = defineCreateObjectAction({
  objectType: objKotodamaBpmnProcessesItem,
  apiName: "create-kotodama-bpmn-processes-item",
  displayName: "Create Kotodama :bpmn_processes Item",
  primaryKeyOption: "userInput",
});
export const modifyKotodamaBpmnProcessesItem = defineModifyObjectAction({
  objectType: objKotodamaBpmnProcessesItem,
  apiName: "modify-kotodama-bpmn-processes-item",
  displayName: "Modify Kotodama :bpmn_processes Item",
});
export const createMigrationRecord = defineCreateObjectAction({
  objectType: objMigrationRecord,
  apiName: "create-migration-record",
  displayName: "Create Migration Record",
  primaryKeyOption: "userInput",
});
export const modifyMigrationRecord = defineModifyObjectAction({
  objectType: objMigrationRecord,
  apiName: "modify-migration-record",
  displayName: "Modify Migration Record",
});
export const createProductsMk1SandwichRecord = defineCreateObjectAction({
  objectType: objProductsMk1SandwichRecord,
  apiName: "create-products-mk1-sandwich-record",
  displayName: "Create ProductsMk1Sandwich Record",
  primaryKeyOption: "userInput",
});
export const modifyProductsMk1SandwichRecord = defineModifyObjectAction({
  objectType: objProductsMk1SandwichRecord,
  apiName: "modify-products-mk1-sandwich-record",
  displayName: "Modify ProductsMk1Sandwich Record",
});
export const createProductsMk1SandwichPartsItem = defineCreateObjectAction({
  objectType: objProductsMk1SandwichPartsItem,
  apiName: "create-products-mk1-sandwich-parts-item",
  displayName: "Create ProductsMk1Sandwich :parts Item",
  primaryKeyOption: "userInput",
});
export const modifyProductsMk1SandwichPartsItem = defineModifyObjectAction({
  objectType: objProductsMk1SandwichPartsItem,
  apiName: "modify-products-mk1-sandwich-parts-item",
  displayName: "Modify ProductsMk1Sandwich :parts Item",
});
export const createProductsMk1SandwichPlacementsItem = defineCreateObjectAction({
  objectType: objProductsMk1SandwichPlacementsItem,
  apiName: "create-products-mk1-sandwich-placements-item",
  displayName: "Create ProductsMk1Sandwich :placements Item",
  primaryKeyOption: "userInput",
});
export const modifyProductsMk1SandwichPlacementsItem = defineModifyObjectAction({
  objectType: objProductsMk1SandwichPlacementsItem,
  apiName: "modify-products-mk1-sandwich-placements-item",
  displayName: "Modify ProductsMk1Sandwich :placements Item",
});
export const createStatusLastSimDeclTickEntry = defineCreateObjectAction({
  objectType: objStatusLastSimDeclTickEntry,
  apiName: "create-status-last-sim-decl-tick-entry",
  displayName: "Create StatusLastSimDeclTick Entry",
  primaryKeyOption: "userInput",
});
export const modifyStatusLastSimDeclTickEntry = defineModifyObjectAction({
  objectType: objStatusLastSimDeclTickEntry,
  apiName: "modify-status-last-sim-decl-tick-entry",
  displayName: "Modify StatusLastSimDeclTick Entry",
});
export const createStatusReviewLedgerEntry = defineCreateObjectAction({
  objectType: objStatusReviewLedgerEntry,
  apiName: "create-status-review-ledger-entry",
  displayName: "Create StatusReviewLedger Entry",
  primaryKeyOption: "userInput",
});
export const modifyStatusReviewLedgerEntry = defineModifyObjectAction({
  objectType: objStatusReviewLedgerEntry,
  apiName: "modify-status-review-ledger-entry",
  displayName: "Modify StatusReviewLedger Entry",
});
export const createStatusRfqQueueRecord = defineCreateObjectAction({
  objectType: objStatusRfqQueueRecord,
  apiName: "create-status-rfq-queue-record",
  displayName: "Create StatusRfqQueue Record",
  primaryKeyOption: "userInput",
});
export const modifyStatusRfqQueueRecord = defineModifyObjectAction({
  objectType: objStatusRfqQueueRecord,
  apiName: "modify-status-rfq-queue-record",
  displayName: "Modify StatusRfqQueue Record",
});
export const createStatusSimLedgerEntry = defineCreateObjectAction({
  objectType: objStatusSimLedgerEntry,
  apiName: "create-status-sim-ledger-entry",
  displayName: "Create StatusSimLedger Entry",
  primaryKeyOption: "userInput",
});
export const modifyStatusSimLedgerEntry = defineModifyObjectAction({
  objectType: objStatusSimLedgerEntry,
  apiName: "modify-status-sim-ledger-entry",
  displayName: "Modify StatusSimLedger Entry",
});
