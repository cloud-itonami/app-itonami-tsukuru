import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { TsukuruSupplier } from './TsukuruSupplier.js';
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

export namespace TsukuruFactoryFacility {
  export type PropertyKeys =
    | 'automationLevel'
    | 'canonicalTargetId'
    | 'cleanRoomGrade'
    | 'commissionedTimestamp'
    | 'createdAt'
    | 'egressPermitted'
    | 'equipmentCount'
    | 'executionMode'
    | 'facilityId'
    | 'facilityName'
    | 'governanceStatus'
    | 'ontologyVerificationState'
    | 'productionCapacity'
    | 'repositoryAnchorId'
    | 'supplierId'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly operatingSupplier: $SingleLinkAccessor<TsukuruSupplier>;
    readonly shipments: TsukuruShipment.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AutomationLevel'
     */
    readonly automationLevel: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CleanRoomGrade'
     */
    readonly cleanRoomGrade: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CommissionedTimestamp'
     */
    readonly commissionedTimestamp: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EquipmentCount'
     */
    readonly equipmentCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FacilityId'
     */
    readonly facilityId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'FacilityName'
     */
    readonly facilityName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProductionCapacity'
     */
    readonly productionCapacity: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SupplierId'
     */
    readonly supplierId: $PropType['string'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<TsukuruFactoryFacility, TsukuruFactoryFacility.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TsukuruFactoryFacility.Props = keyof TsukuruFactoryFacility.Props,
  > = $Osdk.Instance<TsukuruFactoryFacility, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TsukuruFactoryFacility.Props = keyof TsukuruFactoryFacility.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TsukuruFactoryFacility extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TsukuruFactoryFacility';
  primaryKeyApiName: 'facilityId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TsukuruFactoryFacility.ObjectSet;
    props: TsukuruFactoryFacility.Props;
    linksType: TsukuruFactoryFacility.Links;
    strictProps: TsukuruFactoryFacility.StrictProps;
    requiredProps: 'facilityId';
    apiName: 'TsukuruFactoryFacility';
    description: 'A physical manufacturing facility owned or operated by a supplier, with production capacity and equipment specifications.';
    displayName: 'Factory Facility';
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
      operatingSupplier: $ObjectMetadata.Link<TsukuruSupplier, false>;
      shipments: $ObjectMetadata.Link<TsukuruShipment, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'facilityId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AutomationLevel'
       */
      automationLevel: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CleanRoomGrade'
       */
      cleanRoomGrade: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CommissionedTimestamp'
       */
      commissionedTimestamp: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EquipmentCount'
       */
      equipmentCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FacilityId'
       */
      facilityId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FacilityName'
       */
      facilityName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProductionCapacity'
       */
      productionCapacity: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SupplierId'
       */
      supplierId: $PropertyDef<'string', 'nullable', 'single'>;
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
    rid: 'ri.TsukuruFactoryFacility';
    status: 'ACTIVE';
    titleProperty: 'facilityId';
    type: 'object';
    visibility: undefined;
  };
}

export const TsukuruFactoryFacility = {
  type: 'object',
  apiName: 'TsukuruFactoryFacility',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'facilityId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TsukuruFactoryFacility',
  },
} satisfies TsukuruFactoryFacility & { internalDoNotUseMetadata: { rid: string } } as TsukuruFactoryFacility;
