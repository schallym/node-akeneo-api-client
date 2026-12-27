export type Product = {
  uuid: string;
  identifier?: string;
  enabled: boolean;
  family: string | null;
  categories: string[];
  groups: string[];
  parent?: string | null;
  values: { [attributeCode: string]: ProductValue[] };
  associations?: { [associationTypeCode: string]: ProductAssociation };
  quantified_associations?: { [quantifiedAssociationTypeCode: string]: ProductQuantifiedAssociation };
  created: string;
  updated: string;
  metadata?: {
    workflow_status?: string;
  };
  quality_scores?: ProductQualityScore[];
  completenesses?: ProductCompleteness[];
  readiness?: ProductReadiness;
  workflow_execution_statuses?: ProductWorkflowExecutionStatus[];
  proposal_review_status?: ProductProposalReviewStatus;
  /**
   * Read-only codes of the Supplier Organizations the product is assigned to. Only returned when the
   * `with_supplier_organizations` query parameter (or search body property) is set to `true`.
   */
  supplier_organizations?: string[];
};

export type ProductUuid = Omit<Product, 'identifier'> & {
  root_parent?: string;
};

export type ProductValue = {
  data: string | number | boolean | object | string[];
  locale?: string | null;
  scope?: string | null;
  attribute_type?: string;
  linked_data?: [];
  reference_data_name?: string;
};

export type ProductAssociation = {
  groups: string[];
  products: string[];
  product_models: string[];
};

export type ProductQuantifiedAssociation = {
  products: ProductQuantifiedAssociationProduct[];
  product_models: ProductQuantifiedAssociationProductModel[];
};

export type ProductQuantifiedAssociationProduct = {
  identifier: string;
  quantity: number;
};

export type ProductQuantifiedAssociationProductModel = {
  code: string;
  quantity: number;
};

export type ProductQualityScore = {
  scope: string;
  locale: string;
  data: 'A' | 'B' | 'C' | 'D' | 'E';
};

export type ProductCompleteness = {
  scope: string;
  locale: string;
  data: number;
};

export type ProductReadiness = {
  aggregated_scores_by_scope?: {
    scope?: string;
    score?: number;
  }[];
  scores_by_scope_and_locale?: {
    [readinessCode: string]: {
      scope?: string;
      locale?: string;
      score?: number;
      unmet_requirements?: {
        field?: string;
        operator?: string;
        value?: unknown;
      }[];
    }[];
  };
};

/**
 * Review status of each change carried by a draft, grouped like the `values` property so that a change can be
 * matched on its attribute code, locale and scope. Only returned by the draft endpoints when the
 * `with_proposal_review_status` query parameter is set to `true`.
 */
export type ProductProposalReviewStatus = {
  values?: { [attributeCode: string]: ProductProposalReviewStatusChange[] };
};

export type ProductProposalReviewStatusChange = {
  locale?: string | null;
  scope?: string | null;
  review_status?: ProductProposalReviewStatusValue;
};

/**
 * While `metadata.workflow_status` is `proposal_waiting_for_approval`, a `draft` change is one that was submitted
 * and then rejected by a reviewer (or edited by the author after submission), whereas a `to_review` change is still
 * pending. Akeneo documents that clients must treat unknown values as opaque, hence the widened `string` branch.
 */
export type ProductProposalReviewStatusValue = 'draft' | 'to_review' | (string & {});

export type ProductWorkflowExecutionStatus = {
  uuid?: string;
  status?: 'in_progress' | 'completed';
  started_at?: string;
  completed_at?: string | null;
  workflow?: {
    uuid?: string;
    code?: string;
    labels?: { [localeCode: string]: string };
  };
  tasks?: {
    uuid?: string;
    status?: 'in_progress';
    created_at?: string;
    step?: {
      uuid?: string;
      code?: string;
      labels?: { [localeCode: string]: string };
    };
  }[];
};

export type ProductAssociationItem =
  | ProductAssociationItemToProduct
  | ProductAssociationItemToProductModel
  | ProductAssociationItemToGroup
  | ProductAssociationItemToRecord;

export type ProductAssociationItemToProduct = {
  association_type: string;
  type: 'product';
  id: string;
  identifier: string | null;
  quantity?: number;
};

export type ProductAssociationItemToProductModel = {
  association_type: string;
  type: 'product_model';
  id: string;
  quantity?: number;
};

export type ProductAssociationItemToGroup = {
  association_type: string;
  type: 'group';
  id: string;
};

export type ProductAssociationItemToRecord = {
  association_type: string;
  type: 'record';
  reference_entity_code: string;
  id: string;
};

export type ProductAssociationsResponse = {
  _links: {
    self?: { href: string };
    first?: { href: string };
    next?: { href: string };
  };
  _embedded: {
    items?: ProductAssociationItem[];
  };
};

/**
 * Changes on a product, sent for approval by their author and waiting for approval. The `_links` property is only
 * returned on the items of the list endpoint.
 */
export type ProductProposal = {
  _links?: {
    self?: { href: string };
  };
  product_uuid: string;
  author: string;
  created: string;
  values: ProductProposedValues;
};

/**
 * Values proposed by the author of a proposal. Each key is an attribute code.
 */
export type ProductProposedValues = { [attributeCode: string]: ProductProposedValue[] };

export type ProductProposedValue = {
  locale?: string | null;
  scope?: string | null;
  data?: unknown;
};
