import {
  PaginatedResponse,
  ProductAssociationsResponse,
  ProductModelProposal,
  ProductModelSupplierAssignmentResponseItem,
  ProductModelType,
} from '../../src';

const productModelsMock: ProductModelType = {
  code: 'code123',
  family: 'tables',
  family_variant: 'table_variant',
  categories: ['diningtables'],
  created: '2023-01-01T00:00:00Z',
  updated: '2023-01-02T00:00:00Z',
  values: {
    name: [{ locale: 'en_US', scope: null, data: 'Test Product model' }],
    description: [{ locale: 'en_US', scope: null, data: 'This is a test product model.' }],
  },
};

export default {
  get: productModelsMock,
  assignToSuppliers: [
    {
      line: 1,
      product_model_code: 'code123',
      supplier_organization: 'acme',
      status_code: 200,
      products: [{ product_uuid: '1234-5678-9012', status_code: 201, staged_product_uuid: 'staged-1' }],
      product_models: [{ product_model_code: 'code123', status_code: 201, staged_product_model_uuid: 'staged-2' }],
    },
  ] satisfies ProductModelSupplierAssignmentResponseItem[],
  updateCreateSeveral: [
    {
      line: 1,
      code: 'code1',
      status_code: 201,
      message: 'Product model code1 created successfully.',
    },
    {
      line: 2,
      code: 'code2',
      status_code: 201,
      message: 'Product model code2 created successfully.',
    },
  ]
    .map((item) => JSON.stringify(item))
    .join('\n'),
  list: {
    _links: {
      self: { href: 'https://akeneo.test/api/rest/v1/product-models?page=2' },
      first: { href: 'https://akeneo.test/api/rest/v1/product-models' },
    },
    current_page: 1,
    _embedded: {
      items: [productModelsMock],
    },
  },
  getWithProductUuidsAssociations: {
    ...productModelsMock,
    associations: {
      X_SELL: {
        groups: [],
        products: ['d2f3a1b4-5c6d-4e7f-8a9b-0c1d2e3f4a5b', 'a1b2c3d4-e5f6-4789-9abc-def012345678'],
        product_models: ['model_code'],
      },
    },
  } satisfies ProductModelType,
  listWithProductUuidsAssociations: {
    _links: {
      self: { href: 'https://akeneo.test/api/rest/v1/product-models' },
      first: { href: 'https://akeneo.test/api/rest/v1/product-models' },
    },
    current_page: 1,
    _embedded: {
      items: [
        {
          ...productModelsMock,
          associations: {
            X_SELL: {
              groups: [],
              products: ['d2f3a1b4-5c6d-4e7f-8a9b-0c1d2e3f4a5b'],
              product_models: [],
            },
          },
        } satisfies ProductModelType,
      ],
    },
  },
  getDraft: productModelsMock,
  getDraftWithProposalReviewStatus: {
    ...productModelsMock,
    metadata: { workflow_status: 'proposal_waiting_for_approval' },
    proposal_review_status: {
      values: {
        description: [{ locale: 'en_US', scope: null, review_status: 'to_review' }],
        name: [{ locale: 'en_US', scope: null, review_status: 'draft' }],
      },
    },
  } satisfies ProductModelType,
  getAssociations: {
    _links: {
      self: { href: 'https://demo.akeneo.com/api/rest/v1/product-models/test_product_123/associations?limit=10' },
      first: { href: 'https://demo.akeneo.com/api/rest/v1/product-models/test_product_123/associations?limit=10' },
      next: {
        href: 'https://demo.akeneo.com/api/rest/v1/product-models/test_product_123/associations?limit=10&search_after=abc',
      },
    },
    _embedded: {
      items: [
        {
          association_type: 'X_SELL',
          type: 'product',
          id: '25566245-55e4-4d9a-8b8b-2c1d1b0c6e3f',
          identifier: 'big_boot',
        },
        { association_type: 'X_SELL', type: 'product_model', id: 'amor' },
        { association_type: 'X_SELL', type: 'group', id: 'similar_boots' },
        {
          association_type: 'PACK',
          type: 'product',
          id: '5b8e1c0b-4c1e-4f4e-9a4b-6f0b9d1c2a3e',
          identifier: null,
          quantity: 2,
        },
        { association_type: 'PACK', type: 'product_model', id: 'apollon', quantity: 3 },
        { association_type: 'BRAND_SET', type: 'record', reference_entity_code: 'brand', id: 'akeneo' },
      ],
    },
  } satisfies ProductAssociationsResponse,
  getProposal: {
    product_model_code: 'tshirt_cotton',
    author: 'mary',
    created: '2026-10-27T09:12:38+00:00',
    values: {
      description: [{ locale: 'en_US', scope: 'ecommerce', data: 'A comfortable cotton t-shirt' }],
    },
  } satisfies ProductModelProposal,
  listProposals: {
    _links: {
      self: { href: 'https://demo.akeneo.com/api/rest/v1/product-model-proposals?page=1&limit=10&with_count=true' },
      first: { href: 'https://demo.akeneo.com/api/rest/v1/product-model-proposals?page=1&limit=10&with_count=true' },
    },
    current_page: 1,
    items_count: 1,
    _embedded: {
      items: [
        {
          _links: { self: { href: 'https://demo.akeneo.com/api/rest/v1/product-model-proposals/tshirt_cotton/mary' } },
          product_model_code: 'tshirt_cotton',
          author: 'mary',
          created: '2026-10-27T09:12:38+00:00',
          values: {
            description: [{ locale: 'en_US', scope: 'ecommerce', data: 'A comfortable cotton t-shirt' }],
            weight: [{ locale: null, scope: null, data: { amount: '1.5', unit: 'KILOGRAM' } }],
          },
        },
      ],
    },
  } satisfies PaginatedResponse<ProductModelProposal>,
};
