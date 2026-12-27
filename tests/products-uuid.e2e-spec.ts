import nock from 'nock';
import productsUuidMock from './mocks/products-uuid.mock';
import { UpdateProductUuidRequest } from '../src/services/api';
import { AkeneoClient } from '../src';
import { baseUrl, setupAkeneoClient, setupNock, teardownNock } from './akeneo-client-test.utils';

describe('Products UUID API E2E Tests', () => {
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
    nock(baseUrl).get('/api/rest/v1/products-uuid/1234-5678-9012/draft').reply(200, productsUuidMock.getDraft);

    const product = await akeneoClient.productsUuid.getDraft('1234-5678-9012');

    expect(product).toEqual(productsUuidMock.getDraft);
    expect(product.uuid).toBe('1234-5678-9012');
  });

  it('should retrieve a draft product with its proposal review statuses', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/products-uuid/1234-5678-9012/draft')
      .query({ with_proposal_review_status: true })
      .reply(200, productsUuidMock.getDraftWithProposalReviewStatus);

    const product = await akeneoClient.productsUuid.getDraft('1234-5678-9012', {
      with_proposal_review_status: true,
    });

    expect(product).toEqual(productsUuidMock.getDraftWithProposalReviewStatus);
    expect(product.proposal_review_status?.values?.name?.[0].review_status).toBe('draft');
    expect(product.proposal_review_status?.values?.description?.[0].review_status).toBe('to_review');
  });

  it('should submit a draft for approval', async () => {
    nock(baseUrl).post('/api/rest/v1/products-uuid/1234-5678-9012/proposal').reply(204);

    await akeneoClient.productsUuid.submitDraftForApproval('1234-5678-9012');
  });

  it('should update or create multiple products', async () => {
    const products: UpdateProductUuidRequest[] = [
      {
        uuid: 'prod1',
        values: { name: [{ locale: null, scope: null, data: 'Product 1' }] },
      },
      {
        uuid: 'prod2',
        values: { name: [{ locale: null, scope: null, data: 'Product 2' }] },
      },
    ];

    nock(baseUrl).patch('/api/rest/v1/products-uuid').reply(200, productsUuidMock.updateCreateSeveral);

    const result = await akeneoClient.productsUuid.updateOrCreateSeveral(products);

    expect(result).toHaveLength(2);
    expect(result[0].uuid).toBe('prod1');
    expect(result[0].status_code).toBe(201);
    expect(result[1].uuid).toBe('prod2');
  });

  it('should search products', async () => {
    const query = { search: 'filters', with_completenesses: true };

    nock(baseUrl).post('/api/rest/v1/products-uuid/search').query({ limit: 10 }).reply(200, productsUuidMock.search);

    const result = await akeneoClient.productsUuid.search(query, { limit: 10 });

    expect(result).toEqual(productsUuidMock.search);
    expect(result._embedded.items[0].uuid).toBe('1234-5678-9012');
  });

  it('should create a product with query params', async () => {
    const data = {
      uuid: '1234-5678-9012',
      values: { color: [{ locale: null, scope: null, data: 'red' }] },
    };

    nock(baseUrl).post('/api/rest/v1/products-uuid', data).query({ create_missing_options: 'color' }).reply(201);

    await expect(akeneoClient.productsUuid.create(data, { create_missing_options: 'color' })).resolves.toBeUndefined();
  });

  it('should update a product with query params', async () => {
    const data = {
      uuid: '1234-5678-9012',
      values: { name: [{ locale: null, scope: null, data: 'Product 1' }] },
    };

    nock(baseUrl)
      .patch('/api/rest/v1/products-uuid/1234-5678-9012', data as unknown as nock.RequestBodyMatcher)
      .query({ update_parent_values: true })
      .reply(204);

    await expect(
      akeneoClient.productsUuid.update('1234-5678-9012', data, { update_parent_values: true }),
    ).resolves.toBeUndefined();
  });

  it('should handle API authentication process', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/products-uuid/1234-5678-9012/draft')
      .matchHeader('Authorization', 'Bearer new_access_token')
      .reply(200, productsUuidMock.getDraft);

    const product = await akeneoClient.productsUuid.getDraft('1234-5678-9012');

    expect(product).toEqual(productsUuidMock.getDraft);
  });

  it('should handle API errors gracefully', async () => {
    nock(baseUrl).get('/api/rest/v1/products-uuid/nonexistent_product/draft').reply(404, {
      code: 404,
      message: 'Product "nonexistent_product" does not exist.',
    });

    await expect(akeneoClient.productsUuid.getDraft('nonexistent_product')).rejects.toThrow();
  });

  it('should retrieve the associations', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/products-uuid/1234-5678-9012/associations')
      .reply(200, productsUuidMock.getAssociations);

    const associations = await akeneoClient.productsUuid.getAssociations('1234-5678-9012');

    expect(associations).toEqual(productsUuidMock.getAssociations);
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
      .get('/api/rest/v1/products-uuid/1234-5678-9012/associations')
      .query({ search, search_after: 'abc', limit: 2 })
      .reply(200, productsUuidMock.getAssociations);

    const associations = await akeneoClient.productsUuid.getAssociations('1234-5678-9012', {
      search,
      search_after: 'abc',
      limit: 2,
    });

    expect(associations._links.next?.href).toContain('search_after=abc');
  });

  it('should list the proposals waiting for approval', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/product-proposals')
      .query({ page: 1, limit: 10, with_count: true })
      .reply(200, productsUuidMock.listProposals);

    const proposals = await akeneoClient.productsUuid.proposals.list({ page: 1, limit: 10, with_count: true });

    expect(proposals).toEqual(productsUuidMock.listProposals);
    expect(proposals.items_count).toBe(1);
    expect(proposals._embedded.items[0].author).toBe('mary');
  });

  it('should retrieve a proposal', async () => {
    nock(baseUrl).get('/api/rest/v1/product-proposals/1234-5678-9012/mary').reply(200, productsUuidMock.getProposal);

    const proposal = await akeneoClient.productsUuid.proposals.get('1234-5678-9012', 'mary');

    expect(proposal).toEqual(productsUuidMock.getProposal);
  });

  it('should delete a proposal', async () => {
    const scope = nock(baseUrl).delete('/api/rest/v1/product-proposals/1234-5678-9012/mary').reply(204);

    await akeneoClient.productsUuid.proposals.delete('1234-5678-9012', 'mary');

    expect(scope.isDone()).toBe(true);
  });

  it('should retrieve a product with its supplier organizations', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/products-uuid/1234-5678-9012')
      .query({ with_supplier_organizations: true })
      .reply(200, productsUuidMock.getWithSupplierOrganizations);

    const product = await akeneoClient.productsUuid.get('1234-5678-9012', { with_supplier_organizations: true });

    expect(product.supplier_organizations).toEqual(['acme', 'globex']);
  });

  it('should search products with their supplier organizations', async () => {
    nock(baseUrl)
      .post('/api/rest/v1/products-uuid/search', { with_supplier_organizations: true })
      .reply(200, { ...productsUuidMock.list, _embedded: { items: [productsUuidMock.getWithSupplierOrganizations] } });

    const result = await akeneoClient.productsUuid.search({ with_supplier_organizations: true });

    expect(result._embedded.items[0].supplier_organizations).toEqual(['acme', 'globex']);
  });

  it('should assign products to supplier organizations', async () => {
    const data = [{ product_uuid: '1234-5678-9012', supplier_organization: 'acme' }];
    nock(baseUrl)
      .post('/api/rest/v1/products-uuid/assign-to-suppliers', data)
      .query({ notify_users: true })
      .reply(200, productsUuidMock.assignToSuppliers);

    const result = await akeneoClient.productsUuid.assignToSuppliers(data, { notify_users: true });

    expect(result).toEqual(productsUuidMock.assignToSuppliers);
  });
});
