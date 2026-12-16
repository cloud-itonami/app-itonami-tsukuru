import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordSupplierQuote {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    currencyCode: {
      displayName: 'CurrencyCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    leadTimeDays: {
      displayName: 'LeadTimeDays';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    minimumOrderQuantity: {
      displayName: 'MinimumOrderQuantity';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    quoteExpiryTimestamp: {
      displayName: 'QuoteExpiryTimestamp';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    quoteId: {
      displayName: 'QuoteId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    rfqId: {
      displayName: 'RfqId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    submittedTimestamp: {
      displayName: 'SubmittedTimestamp';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    unitPrice: {
      displayName: 'UnitPrice';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Records a supplier's formal quotation response including unit pricing, lead time, and MOQ terms.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly currencyCode: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly leadTimeDays: ActionParam.PrimitiveType<'integer'>;

    readonly minimumOrderQuantity?: ActionParam.PrimitiveType<'integer'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly quoteExpiryTimestamp?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly quoteId: ActionParam.PrimitiveType<'string'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly rfqId?: ActionParam.PrimitiveType<'string'> | null;

    readonly submittedTimestamp?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly unitPrice: ActionParam.PrimitiveType<'double'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Records a supplier's formal quotation response including unit pricing, lead time, and MOQ terms.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordSupplierQuote.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordSupplierQuote.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Records a supplier's formal quotation response including unit pricing, lead time, and MOQ terms.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"string">} currencyCode
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"integer">} leadTimeDays
 * @param {ActionParam.PrimitiveType<"integer">} [minimumOrderQuantity]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"timestamp">} [quoteExpiryTimestamp]
 * @param {ActionParam.PrimitiveType<"string">} quoteId
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} [rfqId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [submittedTimestamp]
 * @param {ActionParam.PrimitiveType<"double">} unitPrice
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordSupplierQuote extends ActionDefinition<recordSupplierQuote.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordSupplierQuote';
    description: "Records a supplier's formal quotation response including unit pricing, lead time, and MOQ terms.";
    displayName: 'Record Supplier Quote';
    modifiedEntities: {
      TsukuruSupplierQuote: {
        created: true;
        modified: false;
      };
    };
    parameters: recordSupplierQuote.ParamsDefinition;
    rid: 'ri.action.record-supplier-quote';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-supplier-quote';

    signatures: recordSupplierQuote.Signatures;
  };
  apiName: 'recordSupplierQuote';
  type: 'action';
  unsanitizedApiName: 'record-supplier-quote';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordSupplierQuote: recordSupplierQuote = {
  apiName: 'recordSupplierQuote',
  type: 'action',
  unsanitizedApiName: 'record-supplier-quote',
  osdkMetadata: $osdkMetadata,
};
