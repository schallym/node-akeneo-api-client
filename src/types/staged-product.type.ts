export type StagedProductValidationError = {
  property: string;
  message: string;
  attribute?: string;
  locale?: string | null;
  scope?: string | null;
  currency?: string;
};

export type StagedProductConflict = {
  type:
    | 'attribute_value'
    | 'family'
    | 'family_variant'
    | 'parent'
    | 'categories'
    | 'groups'
    | 'enabled'
    | 'associations'
    | 'quantified_associations';
  attribute_code: string | null;
  locale: string | null;
  channel: string | null;
  staged_value: unknown;
  catalog_product_value: unknown;
  detected_at: string;
};

/**
 * Values of the staged product that could not be applied, grouped by attribute code.
 */
export type StagedProductUnavailableValues = {
  [attributeCode: string]: {
    locale: string | null;
    scope: string | null;
    data: string | string[];
  }[];
};

export type StagedProductSource = {
  label: string;
  url?: string;
  [key: string]: unknown;
};

export type StagedProduct = {
  uuid?: string;
  validation_status?: string | null;
  validation_errors?: StagedProductValidationError[] | null;
  linked_catalog_resource?: string | null;
  conflicts?: StagedProductConflict[];
  catalog?: string | null;
  /** Only returned when the `with_supplier_collaboration` query parameter is set to `true`. */
  supplier_collaboration?: {
    supplier_organization?: string | null;
    status?: 'to_do' | 'in_progress' | 'in_review' | 'completed' | null;
  } | null;
  deduplication_decision?: {
    decision?: 'set_as_duplicate' | 'created_as_new' | 'creation_failed';
    resolution?: 'keep_the_existing' | 'full_merge' | 'partial_merge' | null;
    catalog_product_uuid?: string | null;
    catalog_product_model_code?: string | null;
    decided_at?: string | null;
    decided_by?: string | null;
  } | null;
  submitted_data?: { [key: string]: unknown } | null;
  normalized_data?: { [key: string]: unknown };
  /** Read-only. */
  metadata?: {
    unavailable_values?: StagedProductUnavailableValues;
  };
  type?: string;
  code?: string;
  family_code?: string | null;
  family_variant_code?: string | null;
  label?: string;
  image?: {
    filePath?: string | null;
    originalFilename?: string | null;
  };
  merge_status?: string | null;
};

export type StagedProductUpsertRequestItem = {
  uuid?: string;
  product_data: { [key: string]: unknown };
  source?: StagedProductSource;
  catalog?: string | null;
};

export type StagedProductUpsertResponseItem = {
  line: number;
  uuid?: string;
  status_code: number;
  validation_status?: string | null;
  validation_errors?: StagedProductValidationError[] | null;
  linked_catalog_resource_identifier?: string;
  linked_catalog_resource_uuid?: string;
  message?: string;
  errors?: StagedProductValidationError[];
};
