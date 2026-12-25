import nock from 'nock';
import productMock from './mocks/products.mock';
import { AkeneoClient } from '../src';
import { baseUrl, setupAkeneoClient, setupNock, teardownNock } from './akeneo-client-test.utils';
import { UpdateProductRequest } from '../src/services/api';

describe('Products API E2E Tests', () => {
  let akeneoClient: AkeneoClient;

  beforeAll(() => {
    akeneoClient = setupAkeneoClient();
  });

  afterAll(() => {
    teardownNock();
  });

  beforeEach(() => {
    setupNock();
  });

  it('should retrieve a draft product', async () => {
    nock(baseUrl).get('/api/rest/v1/products/test_product_123/draft').reply(200, productMock.getDraft);

    const product = await akeneoClient.products.getDraft('test_product_123');

    expect(product).toEqual(productMock.getDraft);
    expect(product.identifier).toBe('test_product_123');
  });

  it('should retrieve a draft product with its proposal review statuses', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/products/test_product_123/draft')
      .query({ with_proposal_review_status: true })
      .reply(200, productMock.getDraftWithProposalReviewStatus);

    const product = await akeneoClient.products.getDraft('test_product_123', {
      with_proposal_review_status: true,
    });

    expect(product).toEqual(productMock.getDraftWithProposalReviewStatus);
    expect(product.proposal_review_status?.values?.name?.[0].review_status).toBe('draft');
    expect(product.proposal_review_status?.values?.description?.[0].review_status).toBe('to_review');
  });

  it('should submit a draft for approval', async () => {
    nock(baseUrl).post('/api/rest/v1/products/test_product_123/proposal').reply(204);

    await akeneoClient.products.submitDraftForApproval('test_product_123');
  });

  it('should update or create multiple products', async () => {
    const products: UpdateProductRequest[] = [
      {
        identifier: 'prod1',
        values: { name: [{ locale: null, scope: null, data: 'Product 1' }] },
      },
      {
        identifier: 'prod2',
        values: { name: [{ locale: null, scope: null, data: 'Product 2' }] },
      },
    ];

    nock(baseUrl).patch('/api/rest/v1/products').reply(200, productMock.updateCreateSeveral);

    const result = await akeneoClient.products.updateOrCreateSeveral(products);

    expect(result).toHaveLength(2);
    expect(result[0].identifier).toBe('prod1');
    expect(result[0].status_code).toBe(201);
    expect(result[1].identifier).toBe('prod2');
  });

  it('should create a product with query params', async () => {
    const data = {
      identifier: 'prod1',
      values: { color: [{ locale: null, scope: null, data: 'red' }] },
    };

    nock(baseUrl).post('/api/rest/v1/products', data).query({ create_missing_options: 'color' }).reply(201);

    await expect(akeneoClient.products.create(data, { create_missing_options: 'color' })).resolves.toBeUndefined();
  });

  it('should update a product with query params', async () => {
    const data: UpdateProductRequest = {
      identifier: 'prod1',
      values: { name: [{ locale: null, scope: null, data: 'Product 1' }] },
    };

    nock(baseUrl)
      .patch('/api/rest/v1/products/prod1', data as unknown as nock.RequestBodyMatcher)
      .query({ update_parent_values: true })
      .reply(204);

    await expect(akeneoClient.products.update('prod1', data, { update_parent_values: true })).resolves.toBeUndefined();
  });

  it('should handle API authentication process', async () => {
    nock(baseUrl).post('/api/oauth/v1/token').reply(200, {
      access_token: 'new_access_token',
      refresh_token: 'new_refresh_token',
      expires_in: 3600,
    });

    nock(baseUrl)
      .get('/api/rest/v1/products/test_product_123/draft')
      .matchHeader('Authorization', 'Bearer new_access_token')
      .reply(200, productMock.getDraft);

    const product = await akeneoClient.products.getDraft('test_product_123');

    expect(product).toEqual(productMock.getDraft);
  });

  it('should handle API errors gracefully', async () => {
    nock(baseUrl).get('/api/rest/v1/products/nonexistent_product/draft').reply(404, {
      code: 404,
      message: 'Product "nonexistent_product" does not exist.',
    });

    await expect(akeneoClient.products.getDraft('nonexistent_product')).rejects.toThrow();
  });

  it('should list products with their supplier organizations', async () => {
    const item = { ...productMock.get, supplier_organizations: ['acme'] };
    nock(baseUrl)
      .get('/api/rest/v1/products')
      .query({ with_supplier_organizations: true })
      .reply(200, { _links: {}, current_page: 1, _embedded: { items: [item] } });

    const result = await akeneoClient.products.list({ with_supplier_organizations: true });

    expect(result._embedded.items[0].supplier_organizations).toEqual(['acme']);
  });

  it('should retrieve a product with its supplier organizations', async () => {
    const item = { ...productMock.get, supplier_organizations: ['acme'] };
    nock(baseUrl)
      .get('/api/rest/v1/products/test_product_123')
      .query({ with_supplier_organizations: true })
      .reply(200, item);

    const product = await akeneoClient.products.get('test_product_123', { with_supplier_organizations: true });

    expect(product.supplier_organizations).toEqual(['acme']);
  });
});
