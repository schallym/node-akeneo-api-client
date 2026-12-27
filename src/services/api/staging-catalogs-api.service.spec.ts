import { StagingCatalogsApi } from './staging-catalogs-api.service';
import { AkeneoApiClient } from '../akeneo-api-client';
import { PaginatedResponse, StagingCatalog } from '../../types';

describe('StagingCatalogsApi', () => {
  const mockHttpClient = {
    get: jest.fn(),
  };

  const mockClient = {
    httpClient: mockHttpClient,
  };

  let api: StagingCatalogsApi;

  beforeEach(() => {
    jest.clearAllMocks();
    api = new StagingCatalogsApi(mockClient as unknown as AkeneoApiClient);
  });

  describe('list', () => {
    it('should fetch a paginated list of staging catalogs', async () => {
      const mockResponse: PaginatedResponse<StagingCatalog> = {
        _embedded: { items: [{ code: 'suppliers', labels: { en_US: 'Suppliers' }, type: 'external' }] },
        current_page: 1,
        _links: {
          self: { href: '/api/rest/v1/staging-catalogs?page=1&limit=100' },
          first: { href: '/api/rest/v1/staging-catalogs?limit=100' },
        },
      };
      mockHttpClient.get.mockResolvedValue({ data: mockResponse });

      const result = await api.list({ page: 1, limit: 100, with_count: true });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/rest/v1/staging-catalogs', {
        params: { page: 1, limit: 100, with_count: true },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should handle errors when listing staging catalogs', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('API error'));

      await expect(api.list()).rejects.toThrow('API error');
    });
  });
});
