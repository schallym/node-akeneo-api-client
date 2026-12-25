import { StagedProductsApi } from './staged-products-api.service';
import { AkeneoApiClient } from '../akeneo-api-client';
import { PaginatedResponse, StagedProduct, StagedProductUpsertRequestItem } from '../../types';

describe('StagedProductsApi', () => {
  const mockHttpClient = {
    get: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  };

  const mockClient = {
    httpClient: mockHttpClient,
  };

  let api: StagedProductsApi;
  const testUuid = '25566245-55c4-4e0d-a5ea-0c1d3e3a6d34';

  beforeEach(() => {
    jest.clearAllMocks();
    api = new StagedProductsApi(mockClient as unknown as AkeneoApiClient);
  });

  describe('list', () => {
    it('should fetch a paginated list of staged products', async () => {
      const mockResponse: PaginatedResponse<StagedProduct> = {
        _embedded: {
          items: [
            {
              uuid: testUuid,
              validation_status: 'valid',
              catalog: 'suppliers',
              supplier_collaboration: { supplier_organization: 'acme', status: 'to_do' },
            },
          ],
        },
        current_page: 1,
        _links: { self: { href: '/api/rest/v1/staged-products?page=1&limit=10' } },
      };
      mockHttpClient.get.mockResolvedValue({ data: mockResponse });
      const params = { page: 1, limit: 10, with_supplier_collaboration: true };

      const result = await api.list(params);

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/rest/v1/staged-products', { params });
      expect(result).toEqual(mockResponse);
    });

    it('should handle errors when listing staged products', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('API error'));

      await expect(api.list()).rejects.toThrow('API error');
    });
  });

  describe('updateOrCreateSeveral', () => {
    it('should PATCH the staged products as a JSON array and return the response', async () => {
      const data: StagedProductUpsertRequestItem[] = [
        { product_data: { identifier: 'sku1' }, source: { label: 'Supplier feed' }, catalog: 'suppliers' },
        { uuid: testUuid, product_data: { identifier: 'sku2' } },
      ];
      const mockResponse = [
        { line: 1, uuid: 'new-uuid', status_code: 201 },
        { line: 2, uuid: testUuid, status_code: 204 },
      ];
      mockHttpClient.patch.mockResolvedValue({ data: mockResponse });

      const result = await api.updateOrCreateSeveral(data);

      expect(mockHttpClient.patch).toHaveBeenCalledWith('/api/rest/v1/staged-products', data);
      expect(result).toEqual(mockResponse);
    });

    it('should handle errors when upserting staged products', async () => {
      mockHttpClient.patch.mockRejectedValue(new Error('API error'));

      await expect(api.updateOrCreateSeveral([])).rejects.toThrow('API error');
    });
  });

  describe('delete', () => {
    it('should delete a staged product by uuid', async () => {
      mockHttpClient.delete.mockResolvedValue({});

      await api.delete(testUuid);

      expect(mockHttpClient.delete).toHaveBeenCalledWith(`/api/rest/v1/staged-products/${testUuid}`);
    });

    it('should handle errors when deleting a staged product', async () => {
      mockHttpClient.delete.mockRejectedValue(new Error('Not found'));

      await expect(api.delete('missing')).rejects.toThrow('Not found');
    });
  });
});
