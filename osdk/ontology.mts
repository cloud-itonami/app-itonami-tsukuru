import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objTsukuruSupplier = defineObject({
  apiName: "TsukuruSupplier",
  displayName: "Supplier",
  pluralDisplayName: "Suppliers",
  description: "A registered B2B supplier entity in the Itonami/Awai economic sphere, with self-declared capability profile and ISIC 4610 classification.",
  primaryKeyPropertyApiName: "supplierId",
  titlePropertyApiName: "supplierId",
  implementsInterfaces: interfaceMapping,
  properties: {
    supplierId: str(),
    supplierName: str(),
    isicCode: str(),
    countryCode: str(),
    certificationLevel: str(),
    registrationTimestamp: ts(),
    activeStatus: bool(),
    quoteId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objTsukuruFactoryFacility = defineObject({
  apiName: "TsukuruFactoryFacility",
  displayName: "Factory Facility",
  pluralDisplayName: "Factory Facilitys",
  description: "A physical manufacturing facility owned or operated by a supplier, with production capacity and equipment specifications.",
  primaryKeyPropertyApiName: "facilityId",
  titlePropertyApiName: "facilityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    facilityId: str(),
    facilityName: str(),
    productionCapacity: int(),
    cleanRoomGrade: str(),
    equipmentCount: int(),
    commissionedTimestamp: ts(),
    automationLevel: dbl(),
    supplierId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objTsukuruRfqInquiry = defineObject({
  apiName: "TsukuruRfqInquiry",
  displayName: "RFQ Inquiry",
  pluralDisplayName: "RFQ Inquirys",
  description: "A buyer-initiated Request for Quotation draft, specifying product requirements, quantities, and target delivery window.",
  primaryKeyPropertyApiName: "rfqId",
  titlePropertyApiName: "rfqId",
  implementsInterfaces: interfaceMapping,
  properties: {
    rfqId: str(),
    rfqTitle: str(),
    productCategory: str(),
    targetQuantity: int(),
    targetDeliveryDate: ts(),
    status: str(),
    createdTimestamp: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objTsukuruSupplierQuote = defineObject({
  apiName: "TsukuruSupplierQuote",
  displayName: "Supplier Quote",
  pluralDisplayName: "Supplier Quotes",
  description: "A supplier's formal quotation response to an RFQ, including unit pricing, lead time, and MOQ terms.",
  primaryKeyPropertyApiName: "quoteId",
  titlePropertyApiName: "quoteId",
  implementsInterfaces: interfaceMapping,
  properties: {
    quoteId: str(),
    unitPrice: dbl(),
    currencyCode: str(),
    leadTimeDays: int(),
    minimumOrderQuantity: int(),
    quoteExpiryTimestamp: ts(),
    submittedTimestamp: ts(),
    rfqId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objTsukuruQualityInspection = defineObject({
  apiName: "TsukuruQualityInspection",
  displayName: "Quality Inspection",
  pluralDisplayName: "Quality Inspections",
  description: "An AQL-based quality inspection record for a production batch, capturing pass/fail results and defect rates.",
  primaryKeyPropertyApiName: "inspectionId",
  titlePropertyApiName: "inspectionId",
  implementsInterfaces: interfaceMapping,
  properties: {
    inspectionId: str(),
    aqlLevel: str(),
    sampleSize: int(),
    defectCount: int(),
    defectRate: dbl(),
    inspectionTimestamp: ts(),
    passStatus: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objTsukuruShipment = defineObject({
  apiName: "TsukuruShipment",
  displayName: "Shipment",
  pluralDisplayName: "Shipments",
  description: "A cross-border logistics shipment record tracking movement of goods from factory to buyer, including customs and carrier data.",
  primaryKeyPropertyApiName: "shipmentId",
  titlePropertyApiName: "shipmentId",
  implementsInterfaces: interfaceMapping,
  properties: {
    shipmentId: str(),
    carrierName: str(),
    trackingNumber: str(),
    originPort: str(),
    destinationPort: str(),
    shippedTimestamp: ts(),
    estimatedArrivalTimestamp: ts(),
    inspectionId: str(),
    facilityId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkSupplierOperatesFacility = defineLink({
  apiName: "supplierOperatesFacility",
  one: {
    object: objTsukuruSupplier,
    metadata: {
      apiName: "facilities",
      displayName: "facilities",
      pluralDisplayName: "facilities",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTsukuruFactoryFacility,
    metadata: {
      apiName: "operatingSupplier",
      displayName: "operatingSupplier",
      pluralDisplayName: "operatingSupplier",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "supplierId",
});

export const linkRfqReceivedQuotes = defineLink({
  apiName: "rfqReceivedQuotes",
  one: {
    object: objTsukuruRfqInquiry,
    metadata: {
      apiName: "quotes",
      displayName: "quotes",
      pluralDisplayName: "quotes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTsukuruSupplierQuote,
    metadata: {
      apiName: "rfq",
      displayName: "rfq",
      pluralDisplayName: "rfq",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "rfqId",
});

export const linkQuoteSubmittedBySupplier = defineLink({
  apiName: "quoteSubmittedBySupplier",
  one: {
    object: objTsukuruSupplierQuote,
    metadata: {
      apiName: "quotes",
      displayName: "quotes",
      pluralDisplayName: "quotes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTsukuruSupplier,
    metadata: {
      apiName: "submittingSupplier",
      displayName: "submittingSupplier",
      pluralDisplayName: "submittingSupplier",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "quoteId",
});

export const linkShipmentCarriesInspectedBatch = defineLink({
  apiName: "shipmentCarriesInspectedBatch",
  one: {
    object: objTsukuruQualityInspection,
    metadata: {
      apiName: "shipments",
      displayName: "shipments",
      pluralDisplayName: "shipments",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTsukuruShipment,
    metadata: {
      apiName: "inspectedBatch",
      displayName: "inspectedBatch",
      pluralDisplayName: "inspectedBatch",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "inspectionId",
});

export const linkFacilityProducesShipment = defineLink({
  apiName: "facilityProducesShipment",
  one: {
    object: objTsukuruFactoryFacility,
    metadata: {
      apiName: "shipments",
      displayName: "shipments",
      pluralDisplayName: "shipments",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTsukuruShipment,
    metadata: {
      apiName: "producingFacility",
      displayName: "producingFacility",
      pluralDisplayName: "producingFacility",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "facilityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "tsukuruB2bProcurementToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "tsukuruB2bProcurementGovernedRecords",
      displayName: "tsukuruB2bProcurementGovernedRecords",
      pluralDisplayName: "tsukuruB2bProcurementGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTsukuruSupplier,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "tsukuruB2bProcurementToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "tsukuruB2bProcurementDomainItems",
      displayName: "tsukuruB2bProcurementDomainItems",
      pluralDisplayName: "tsukuruB2bProcurementDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTsukuruSupplier,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRegisterSupplierProfile = defineCreateObjectAction({
  objectType: objTsukuruSupplier,
  apiName: "register-supplier-profile",
  displayName: "Register Supplier Profile",
  description: "Creates a new supplier entity with self-declared capability profile and ISIC 4610 classification.",
  status: "active",
  parameterConfiguration: {
    supplierId: reqStr(),
    supplierName: reqStr(),
    isicCode: reqStr(),
    countryCode: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionSubmitRfqDraft = defineCreateObjectAction({
  objectType: objTsukuruRfqInquiry,
  apiName: "submit-rfq-draft",
  displayName: "Submit RFQ Draft",
  description: "Creates a new RFQ inquiry draft with product requirements, quantities, and optional escrow intent flag.",
  status: "active",
  parameterConfiguration: {
    rfqId: reqStr(),
    rfqTitle: reqStr(),
    productCategory: reqStr(),
    targetQuantity: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordSupplierQuote = defineCreateObjectAction({
  objectType: objTsukuruSupplierQuote,
  apiName: "record-supplier-quote",
  displayName: "Record Supplier Quote",
  description: "Records a supplier's formal quotation response including unit pricing, lead time, and MOQ terms.",
  status: "active",
  parameterConfiguration: {
    quoteId: reqStr(),
    unitPrice: reqDbl(),
    currencyCode: reqStr(),
    leadTimeDays: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionLogQualityInspection = defineCreateObjectAction({
  objectType: objTsukuruQualityInspection,
  apiName: "log-quality-inspection",
  displayName: "Log Quality Inspection",
  description: "Logs an AQL-based quality inspection result for a production batch, capturing sample size, defect count, and pass/fail status.",
  status: "active",
  parameterConfiguration: {
    inspectionId: reqStr(),
    aqlLevel: reqStr(),
    sampleSize: reqInt(),
    defectCount: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionDispatchShipment = defineCreateObjectAction({
  objectType: objTsukuruShipment,
  apiName: "dispatch-shipment",
  displayName: "Dispatch Shipment",
  description: "Creates a new cross-border shipment record with carrier, tracking, and customs clearance tracking fields.",
  status: "active",
  parameterConfiguration: {
    shipmentId: reqStr(),
    carrierName: reqStr(),
    trackingNumber: reqStr(),
    originPort: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
