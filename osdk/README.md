<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-tsukuru — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-tsukuru-v1`
- **Display Name**: Tsukuru B2B Procurement Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `tsukuruB2bProcurementToRepositoryAnchor` -> `gov.RepositoryAnchor`, `tsukuruB2bProcurementToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 14 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `TsukuruSupplier` (PK: `supplierId`) — A registered B2B supplier entity in the Itonami/Awai economic sphere, with self-declared capability profile and ISIC 4610 classification.
- `TsukuruFactoryFacility` (PK: `facilityId`) — A physical manufacturing facility owned or operated by a supplier, with production capacity and equipment specifications.
- `TsukuruRfqInquiry` (PK: `rfqId`) — A buyer-initiated Request for Quotation draft, specifying product requirements, quantities, and target delivery window.
- `TsukuruSupplierQuote` (PK: `quoteId`) — A supplier's formal quotation response to an RFQ, including unit pricing, lead time, and MOQ terms.
- `TsukuruQualityInspection` (PK: `inspectionId`) — An AQL-based quality inspection record for a production batch, capturing pass/fail results and defect rates.
- `TsukuruShipment` (PK: `shipmentId`) — A cross-border logistics shipment record tracking movement of goods from factory to buyer, including customs and carrier data.
