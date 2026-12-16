import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { TsukuruShipment } from './TsukuruShipment.js';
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

export namespace TsukuruQualityInspection {
  export type PropertyKeys =
    | 'aqlLevel'
    | 'canonicalTargetId'
    | 'createdAt'
    | 'defectCount'
    | 'defectRate'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'inspectionId'
    | 'inspectionTimestamp'
    | 'ontologyVerificationState'
    | 'passStatus'
    | 'repositoryAnchorId'
    | 'sampleSize'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly shipments: TsukuruShipment.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AqlLevel'
     */
    readonly aqlLevel: $PropType['string'] | undefined;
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
     *   display name: 'DefectCount'
     */
    readonly defectCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DefectRate'
     */
    readonly defectRate: $PropType['double'] | undefined;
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
     *   display name: 'InspectionId'
     */
    readonly inspectionId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'InspectionTimestamp'
     */
    readonly inspectionTimestamp: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PassStatus'
     */
    readonly passStatus: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SampleSize'
     */
    readonly sampleSize: $PropType['integer'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<TsukuruQualityInspection, TsukuruQualityInspection.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TsukuruQualityInspection.Props = keyof TsukuruQualityInspection.Props,
  > = $Osdk.Instance<TsukuruQualityInspection, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TsukuruQualityInspection.Props = keyof TsukuruQualityInspection.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TsukuruQualityInspection extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TsukuruQualityInspection';
  primaryKeyApiName: 'inspectionId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TsukuruQualityInspection.ObjectSet;
    props: TsukuruQualityInspection.Props;
    linksType: TsukuruQualityInspection.Links;
    strictProps: TsukuruQualityInspection.StrictProps;
    requiredProps: 'inspectionId';
    apiName: 'TsukuruQualityInspection';
    description: 'An AQL-based quality inspection record for a production batch, capturing pass/fail results and defect rates.';
    displayName: 'Quality Inspection';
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
      shipments: $ObjectMetadata.Link<TsukuruShipment, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'inspectionId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AqlLevel'
       */
      aqlLevel: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'DefectCount'
       */
      defectCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DefectRate'
       */
      defectRate: $PropertyDef<'double', 'nullable', 'single'>;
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
       *   display name: 'InspectionId'
       */
      inspectionId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'InspectionTimestamp'
       */
      inspectionTimestamp: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PassStatus'
       */
      passStatus: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SampleSize'
       */
      sampleSize: $PropertyDef<'integer', 'nullable', 'single'>;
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
    rid: 'ri.TsukuruQualityInspection';
    status: 'ACTIVE';
    titleProperty: 'inspectionId';
    type: 'object';
    visibility: undefined;
  };
}

export const TsukuruQualityInspection = {
  type: 'object',
  apiName: 'TsukuruQualityInspection',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'inspectionId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TsukuruQualityInspection',
  },
} satisfies TsukuruQualityInspection & { internalDoNotUseMetadata: { rid: string } } as TsukuruQualityInspection;
