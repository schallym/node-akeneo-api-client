import { PaginatedResponse, StagedProduct, StagedProductUpsertResponseItem } from '../../src';

const stagedProductMock: StagedProduct = {
  uuid: '25566245-55c4-4e0d-a5ea-0c1d3e3a6d34',
  validation_status: 'invalid',
  validation_errors: [
    { property: 'values', message: 'This value is too long.', attribute: 'name', locale: 'en_US', scope: null },
  ],
  linked_catalog_resource: null,
  conflicts: [
    {
      type: 'attribute_value',
      attribute_code: 'name',
      locale: 'en_US',
      channel: null,
      staged_value: 'New name',
      catalog_product_value: 'Old name',
      detected_at: '2026-10-02T09:00:00+00:00',
    },
  ],
  catalog: 'suppliers',
  supplier_collaboration: { supplier_organization: 'acme', status: 'in_progress' },
  deduplication_decision: null,
  submitted_data: { identifier: 'sku1' },
  normalized_data: { identifier: 'sku1' },
  metadata: {
    unavailable_values: { color: [{ locale: null, scope: null, data: ['purple'] }] },
  },
  type: 'product',
  code: 'sku1',
  family_code: 'shoes',
  family_variant_code: null,
  label: 'Sku 1',
  image: { filePath: null, originalFilename: null },
  merge_status: null,
};

export default {
  get: stagedProductMock,
  list: {
    _embedded: { items: [stagedProductMock] },
    current_page: 1,
    _links: {
      self: { href: '/api/rest/v1/staged-products?page=1&limit=10' },
      first: { href: '/api/rest/v1/staged-products?limit=10' },
    },
  } satisfies PaginatedResponse<StagedProduct>,
  updateOrCreateSeveral: [
    { line: 1, uuid: '25566245-55c4-4e0d-a5ea-0c1d3e3a6d34', status_code: 204, validation_status: 'valid' },
    { line: 2, status_code: 422, message: 'Validation failed.', errors: [{ property: 'product_data', message: 'x' }] },
  ] satisfies StagedProductUpsertResponseItem[],
};
