export type ProductModelType = {
  code: string;
  family: string | null;
  family_variant: string;
  categories: string[];
  parent?: string | null;
  values: { [attributeCode: string]: ProductModelValue[] };
  associations?: { [associationTypeCode: string]: ProductModelAssociation };
  quantified_associations?: { [quantifiedAssociationTypeCode: string]: ProductModelQuantifiedAssociation };
  created: string;
  updated: string;
  metadata?: {
    workflow_status?: string;
  };
  quality_scores?: ProductModelQualityScore[];
  readiness?: ProductModelReadiness;
  workflow_execution_statuses?: ProductModelWorkflowExecutionStatus[];
  proposal_review_status?: ProductModelProposalReviewStatus;
};

export type ProductModel = ProductModelType;

export type ProductModelValue = {
  data: string | number | boolean | object | string[];
  locale?: string | null;
  scope?: string | null;
  attribute_type?: string;
  linked_data?: [];
  reference_data_name?: string;
};

export type ProductModelAssociation = {
  groups: string[];
  /**
   * Product identifiers by default. When the `with_product_uuids_associations` query parameter is set to `true`, the
   * products are returned as UUIDs instead, and products carrying no identifier value are included as well.
   */
  products: string[];
  product_models: string[];
};

export type ProductModelQuantifiedAssociation = {
  products: ProductModelQuantifiedAssociationProduct[];
  product_models: ProductModelQuantifiedAssociationProductModel[];
};

export type ProductModelQuantifiedAssociationProduct = {
  identifier: string;
  quantity: number;
};

export type ProductModelQuantifiedAssociationProductModel = {
  code: string;
  quantity: number;
};

export type ProductModelQualityScore = {
  scope: string;
  locale: string;
  data: 'A' | 'B' | 'C' | 'D' | 'E';
};

export type ProductModelReadiness = {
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
 * matched on its attribute code, locale and scope. Only returned by the draft endpoint when the
 * `with_proposal_review_status` query parameter is set to `true`.
 */
export type ProductModelProposalReviewStatus = {
  values?: { [attributeCode: string]: ProductModelProposalReviewStatusChange[] };
};

export type ProductModelProposalReviewStatusChange = {
  locale?: string | null;
  scope?: string | null;
  review_status?: ProductModelProposalReviewStatusValue;
};

/**
 * While `metadata.workflow_status` is `proposal_waiting_for_approval`, a `draft` change is one that was submitted
 * and then rejected by a reviewer (or edited by the author after submission), whereas a `to_review` change is still
 * pending. Akeneo documents that clients must treat unknown values as opaque, hence the widened `string` branch.
 */
export type ProductModelProposalReviewStatusValue = 'draft' | 'to_review' | (string & {});

export type ProductModelWorkflowExecutionStatus = {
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

/**
 * Changes on a product model, sent for approval by their author and waiting for approval. The `_links` property is
 * only returned on the items of the list endpoint.
 */
export type ProductModelProposal = {
  _links?: {
    self?: { href: string };
  };
  product_model_code: string;
  author: string;
  created: string;
  values: ProductModelProposedValues;
};

/**
 * Values proposed by the author of a proposal. Each key is an attribute code.
 */
export type ProductModelProposedValues = { [attributeCode: string]: ProductModelProposedValue[] };

export type ProductModelProposedValue = {
  locale?: string | null;
  scope?: string | null;
  data?: unknown;
};

/**
 * One product model to assign, with its variant products, to a Supplier Organization
 * (`POST /api/rest/v1/product-models/assign-to-suppliers`).
 */
export type ProductModelSupplierAssignmentRequestItem = {
  product_model_code: string;
  supplier_organization: string;
};

export type ProductModelSupplierAssignmentResponseItem = {
  line: number;
  product_model_code?: string;
  supplier_organization?: string;
  status_code: 200 | 400 | 404;
  products?: {
    product_uuid: string;
    status_code: 200 | 201 | 422;
    staged_product_uuid?: string;
    message?: string;
  }[];
  product_models?: {
    product_model_code: string;
    status_code: 200 | 201 | 422;
    staged_product_model_uuid?: string;
    message?: string;
  }[];
  message?: string;
};
