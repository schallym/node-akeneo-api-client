import nock from 'nock';
import { AkeneoClient, StagedProductUpsertRequestItem } from '../src';
import { baseUrl, setupAkeneoClient, setupNock, teardownNock } from './akeneo-client-test.utils';
import stagedProductMock from './mocks/staged-product.mock';

describe('StagedProductsApi E2E', () => {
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

  it('should fetch a paginated list of staged products', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/staged-products')
      .query({ page: 1, limit: 10, with_supplier_collaboration: true })
      .reply(200, stagedProductMock.list);

    const result = await akeneoClient.stagedProducts.list({ page: 1, limit: 10, with_supplier_collaboration: true });
    expect(result).toEqual(stagedProductMock.list);
  });

  it('should handle errors when listing staged products', async () => {
    nock(baseUrl).get('/api/rest/v1/staged-products').reply(500, { message: 'API error' });

    await expect(akeneoClient.stagedProducts.list()).rejects.toThrow();
  });

  it('should create or update staged products in batch', async () => {
    const data: StagedProductUpsertRequestItem[] = [
      { uuid: '25566245-55c4-4e0d-a5ea-0c1d3e3a6d34', product_data: { identifier: 'sku1' } },
      { product_data: {}, source: { label: 'Supplier feed', url: 'https://example.com' }, catalog: 'suppliers' },
    ];
    nock(baseUrl)
      .patch('/api/rest/v1/staged-products', JSON.stringify(data))
      .matchHeader('Content-Type', /application\/json/)
      .reply(200, stagedProductMock.updateOrCreateSeveral);

    const result = await akeneoClient.stagedProducts.updateOrCreateSeveral(data);
    expect(result).toEqual(stagedProductMock.updateOrCreateSeveral);
  });

  it('should delete a staged product', async () => {
    const scope = nock(baseUrl).delete('/api/rest/v1/staged-products/25566245-55c4-4e0d-a5ea-0c1d3e3a6d34').reply(204);

    await akeneoClient.stagedProducts.delete('25566245-55c4-4e0d-a5ea-0c1d3e3a6d34');
    expect(scope.isDone()).toBe(true);
  });

  it('should handle errors when deleting a staged product', async () => {
    nock(baseUrl).delete('/api/rest/v1/staged-products/missing').reply(404, { message: 'Not found' });

    await expect(akeneoClient.stagedProducts.delete('missing')).rejects.toThrow();
  });
});
