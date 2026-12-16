import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { TsukuruRfqInquiry } from './TsukuruRfqInquiry.js';
import type { TsukuruSupplier } from './TsukuruSupplier.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace TsukuruSupplierQuote {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'createdAt'
    | 'currencyCode'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'leadTimeDays'
    | 'minimumOrderQuantity'
    | 'ontologyVerificationState'
    | 'quoteExpiryTimestamp'
    | 'quoteId'
    | 'repositoryAnchorId'
    | 'rfqId'
    | 'submittedTimestamp'
    | 'unitPrice'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly quotes: TsukuruSupplier.ObjectSet;
    readonly rfq: $SingleLinkAccessor<TsukuruRfqInquiry>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CurrencyCode'
     */
    readonly currencyCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LeadTimeDays'
     */
    readonly leadTimeDays: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MinimumOrderQuantity'
     */
    readonly minimumOrderQuantity: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'QuoteExpiryTimestamp'
     */
    readonly quoteExpiryTimestamp: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'QuoteId'
     */
    readonly quoteId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RfqId'
     */
    readonly rfqId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SubmittedTimestamp'
     */
    readonly submittedTimestamp: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UnitPrice'
     */
    readonly unitPrice: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TsukuruSupplierQuote, TsukuruSupplierQuote.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TsukuruSupplierQuote.Props = keyof TsukuruSupplierQuote.Props,
  > = $Osdk.Instance<TsukuruSupplierQuote, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TsukuruSupplierQuote.Props = keyof TsukuruSupplierQuote.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TsukuruSupplierQuote extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TsukuruSupplierQuote';
  primaryKeyApiName: 'quoteId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TsukuruSupplierQuote.ObjectSet;
    props: TsukuruSupplierQuote.Props;
    linksType: TsukuruSupplierQuote.Links;
    strictProps: TsukuruSupplierQuote.StrictProps;
    requiredProps: 'quoteId';
    apiName: 'TsukuruSupplierQuote';
    description: "A supplier's formal quotation response to an RFQ, including unit pricing, lead time, and MOQ terms.";
    displayName: 'Supplier Quote';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      quotes: $ObjectMetadata.Link<TsukuruSupplier, true>;
      rfq: $ObjectMetadata.Link<TsukuruRfqInquiry, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'quoteId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CurrencyCode'
       */
      currencyCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LeadTimeDays'
       */
      leadTimeDays: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MinimumOrderQuantity'
       */
      minimumOrderQuantity: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'QuoteExpiryTimestamp'
       */
      quoteExpiryTimestamp: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'QuoteId'
       */
      quoteId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RfqId'
       */
      rfqId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SubmittedTimestamp'
       */
      submittedTimestamp: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UnitPrice'
       */
      unitPrice: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.TsukuruSupplierQuote';
    status: 'ACTIVE';
    titleProperty: 'quoteId';
    type: 'object';
    visibility: undefined;
  };
}

export const TsukuruSupplierQuote = {
  type: 'object',
  apiName: 'TsukuruSupplierQuote',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'quoteId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TsukuruSupplierQuote',
  },
} satisfies TsukuruSupplierQuote & { internalDoNotUseMetadata: { rid: string } } as TsukuruSupplierQuote;
