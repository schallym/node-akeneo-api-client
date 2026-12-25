import nock from 'nock';
import { UpdateProductModelRequest } from '../src/services/api';
import productModelsMock from './mocks/product-models.mock';
import { AkeneoClient } from '../src';
import { baseUrl, setupAkeneoClient, setupNock, teardownNock } from './akeneo-client-test.utils';

describe('Product models API E2E Tests', () => {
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

  it('should retrieve a draft product model', async () => {
    nock(baseUrl).get('/api/rest/v1/product-models/code123/draft').reply(200, productModelsMock.getDraft);

    const productModel = await akeneoClient.productModels.getDraft('code123');

    expect(productModel).toEqual(productModelsMock.getDraft);
    expect(productModel.code).toBe('code123');
  });

  it('should retrieve a draft product model with its proposal review statuses', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/product-models/code123/draft')
      .query({ with_proposal_review_status: true })
      .reply(200, productModelsMock.getDraftWithProposalReviewStatus);

    const productModel = await akeneoClient.productModels.getDraft('code123', {
      with_proposal_review_status: true,
    });

    expect(productModel).toEqual(productModelsMock.getDraftWithProposalReviewStatus);
    expect(productModel.proposal_review_status?.values?.name?.[0].review_status).toBe('draft');
    expect(productModel.proposal_review_status?.values?.description?.[0].review_status).toBe('to_review');
  });

  it('should retrieve a product model with its associations as product UUIDs', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/product-models/code123')
      .query({ with_product_uuids_associations: true })
      .reply(200, productModelsMock.getWithProductUuidsAssociations);

    const productModel = await akeneoClient.productModels.get('code123', { with_product_uuids_associations: true });

    expect(productModel).toEqual(productModelsMock.getWithProductUuidsAssociations);
    expect(productModel.associations?.X_SELL.products).toEqual([
      'd2f3a1b4-5c6d-4e7f-8a9b-0c1d2e3f4a5b',
      'a1b2c3d4-e5f6-4789-9abc-def012345678',
    ]);
  });

  it('should list product models with their associations as product UUIDs', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/product-models')
      .query({ with_product_uuids_associations: true })
      .reply(200, productModelsMock.listWithProductUuidsAssociations);

    const result = await akeneoClient.productModels.list({ with_product_uuids_associations: true });

    expect(result._embedded.items).toHaveLength(1);
    expect(result._embedded.items[0].associations?.X_SELL.products).toEqual(['d2f3a1b4-5c6d-4e7f-8a9b-0c1d2e3f4a5b']);
  });

  it('should submit a draft for approval', async () => {
    nock(baseUrl).post('/api/rest/v1/product-models/code123/proposal').reply(204);

    await akeneoClient.productModels.submitDraftForApproval('code123');
  });

  it('should update or create multiple products', async () => {
    const products: UpdateProductModelRequest[] = [
      {
        code: 'code1',
        values: { name: [{ locale: null, scope: null, data: 'Product 1' }] },
      },
      {
        code: 'code2',
        values: { name: [{ locale: null, scope: null, data: 'Product 2' }] },
      },
    ];

    nock(baseUrl).patch('/api/rest/v1/product-models').reply(200, productModelsMock.updateCreateSeveral);

    const result = await akeneoClient.productModels.updateOrCreateSeveral(products);

    expect(result).toHaveLength(2);
    expect(result[0].code).toBe('code1');
    expect(result[0].status_code).toBe(201);
    expect(result[1].code).toBe('code2');
  });

  it('should create a product model with query params', async () => {
    const data = {
      code: 'model1',
      family: 'shoes',
      family_variant: 'shoes_size',
    };

    nock(baseUrl).post('/api/rest/v1/product-models', data).query({ create_missing_options: 'color' }).reply(201);

    await expect(akeneoClient.productModels.create(data, { create_missing_options: 'color' })).resolves.toBeUndefined();
  });

  it('should update a product model with query params', async () => {
    const data = {
      values: { name: [{ locale: null, scope: null, data: 'Model 1' }] },
    };

    nock(baseUrl)
      .patch('/api/rest/v1/product-models/model1', data as unknown as nock.RequestBodyMatcher)
      .query({ create_missing_options: 'color' })
      .reply(204);

    await expect(
      akeneoClient.productModels.update('model1', data, { create_missing_options: 'color' }),
    ).resolves.toBeUndefined();
  });

  it('should handle API authentication process', async () => {
    nock(baseUrl).post('/api/oauth/v1/token').reply(200, {
      access_token: 'new_access_token',
      refresh_token: 'new_refresh_token',
      expires_in: 3600,
    });

    nock(baseUrl)
      .get('/api/rest/v1/product-models/test_product_123/draft')
      .matchHeader('Authorization', 'Bearer new_access_token')
      .reply(200, productModelsMock.getDraft);

    const product = await akeneoClient.productModels.getDraft('test_product_123');

    expect(product).toEqual(productModelsMock.getDraft);
  });

  it('should handle API errors gracefully', async () => {
    nock(baseUrl).get('/api/rest/v1/product-models/nonexistent_product/draft').reply(404, {
      code: 404,
      message: 'Product "nonexistent_product" does not exist.',
    });

    await expect(akeneoClient.productModels.getDraft('nonexistent_product')).rejects.toThrow();
  });

  it('should retrieve the associations', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/product-models/test_product_123/associations')
      .reply(200, productModelsMock.getAssociations);

    const associations = await akeneoClient.productModels.getAssociations('test_product_123');

    expect(associations).toEqual(productModelsMock.getAssociations);
    expect(associations._embedded.items).toHaveLength(6);
    expect(associations._embedded.items?.[5]).toEqual({
      association_type: 'BRAND_SET',
      type: 'record',
      reference_entity_code: 'brand',
      id: 'akeneo',
    });
  });

  it('should retrieve the associations filtered by association type, page by page', async () => {
    const search = JSON.stringify({ association_type: [{ operator: 'IN', value: ['PACK'] }] });

    nock(baseUrl)
      .get('/api/rest/v1/product-models/test_product_123/associations')
      .query({ search, search_after: 'abc', limit: 2 })
      .reply(200, productModelsMock.getAssociations);

    const associations = await akeneoClient.productModels.getAssociations('test_product_123', {
      search,
      search_after: 'abc',
      limit: 2,
    });

    expect(associations._links.next?.href).toContain('search_after=abc');
  });

  it('should list the proposals waiting for approval', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/product-model-proposals')
      .query({ page: 1, limit: 10, with_count: true })
      .reply(200, productModelsMock.listProposals);

    const proposals = await akeneoClient.productModels.proposals.list({ page: 1, limit: 10, with_count: true });

    expect(proposals).toEqual(productModelsMock.listProposals);
    expect(proposals.items_count).toBe(1);
    expect(proposals._embedded.items[0].author).toBe('mary');
  });

  it('should retrieve a proposal', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/product-model-proposals/tshirt_cotton/mary')
      .reply(200, productModelsMock.getProposal);

    const proposal = await akeneoClient.productModels.proposals.get('tshirt_cotton', 'mary');

    expect(proposal).toEqual(productModelsMock.getProposal);
  });

  it('should delete a proposal', async () => {
    const scope = nock(baseUrl).delete('/api/rest/v1/product-model-proposals/tshirt_cotton/mary').reply(204);

    await akeneoClient.productModels.proposals.delete('tshirt_cotton', 'mary');

    expect(scope.isDone()).toBe(true);
  });

  it('should assign product models and their variants to supplier organizations', async () => {
    const data = [{ product_model_code: 'code123', supplier_organization: 'acme' }];
    nock(baseUrl)
      .post('/api/rest/v1/product-models/assign-to-suppliers', data)
      .reply(200, productModelsMock.assignToSuppliers);

    const result = await akeneoClient.productModels.assignToSuppliers(data);

    expect(result).toEqual(productModelsMock.assignToSuppliers);
  });
});
