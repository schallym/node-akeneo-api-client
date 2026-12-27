import { ProductsUuidApi, UpdateProductUuidRequest } from './product-uuid-api.service';
import { AkeneoApiClient } from '../';
import { ProductUuid } from '../../types';

jest.mock('../akeneo-api-client');

describe('ProductsUuidApi', () => {
  const mockHttpClient = {
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  };

  const mockClient = {
    httpClient: mockHttpClient,
  };

  let api: ProductsUuidApi;
  const testUuid = 'abc123-def456-ghi789';

  beforeEach(() => {
    jest.clearAllMocks();
    api = new ProductsUuidApi(mockClient as unknown as AkeneoApiClient);
  });

  describe('updateOrCreateSeveral', () => {
    it('should send PATCH request with correctly formatted data', async () => {
      const products: UpdateProductUuidRequest[] = [
        { uuid: 'uuid1', values: { name: [{ locale: null, scope: null, data: 'Product 1' }] } },
        { uuid: 'uuid2', values: { name: [{ locale: null, scope: null, data: 'Product 2' }] } },
      ];

      const mockResponseData =
        '{"line":1,"uuid":"uuid1","status_code":201,"message":"Created"}\n' +
        '{"line":2,"uuid":"uuid2","status_code":201,"message":"Created"}';

      mockHttpClient.patch.mockResolvedValue({ data: mockResponseData });

      const result = await api.updateOrCreateSeveral(products);

      expect(mockHttpClient.patch).toHaveBeenCalledWith(
        '/api/rest/v1/products-uuid',
        JSON.stringify(products[0]) + '\n' + JSON.stringify(products[1]),
        {
          headers: {
            'Content-Type': 'application/vnd.akeneo.collection+json',
          },
        },
      );

      expect(result).toEqual([
        { line: 1, uuid: 'uuid1', status_code: 201, message: 'Created' },
        { line: 2, uuid: 'uuid2', status_code: 201, message: 'Created' },
      ]);
    });

    it('should send PATCH request with single product and return response', async () => {
      const product: UpdateProductUuidRequest = {
        uuid: 'uuid1',
        values: { name: [{ locale: null, scope: null, data: 'Single Product' }] },
      };

      const mockResponseData = { line: 1, uuid: 'uuid1', status_code: 200, message: 'Updated' };

      mockHttpClient.patch.mockResolvedValue({ data: mockResponseData });

      const result = await api.updateOrCreateSeveral([product]);

      expect(mockHttpClient.patch).toHaveBeenCalledWith('/api/rest/v1/products-uuid', JSON.stringify(product), {
        headers: {
          'Content-Type': 'application/vnd.akeneo.collection+json',
        },
      });

      expect(result).toEqual([mockResponseData]);
    });
  });

  describe('submitDraftForApproval', () => {
    it('should send POST request to submit draft', async () => {
      mockHttpClient.post.mockResolvedValue({ data: {} });

      await api.submitDraftForApproval(testUuid);

      expect(mockHttpClient.post).toHaveBeenCalledWith(`/api/rest/v1/products-uuid/${testUuid}/proposal`, {});
    });
  });

  describe('getDraft', () => {
    it('should send GET request and return draft product', async () => {
      const mockProduct: ProductUuid = {
        uuid: testUuid,
        family: 'test_family',
        enabled: true,
        categories: ['category1'],
        groups: ['group1'],
        created: '2023-01-01T00:00:00Z',
        updated: '2023-01-02T00:00:00Z',
        values: {
          name: [{ locale: 'en_US', scope: null, data: 'Test Product' }],
        },
      };

      mockHttpClient.get.mockResolvedValue({ data: mockProduct });

      const result = await api.getDraft(testUuid);

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/products-uuid/${testUuid}/draft`, {
        params: undefined,
      });

      expect(result).toEqual(mockProduct);
    });

    it('should forward the with_proposal_review_status param and return the review statuses', async () => {
      const mockProduct: ProductUuid = {
        uuid: testUuid,
        family: 'test_family',
        enabled: true,
        categories: ['category1'],
        groups: ['group1'],
        created: '2023-01-01T00:00:00Z',
        updated: '2023-01-02T00:00:00Z',
        values: {
          name: [{ locale: 'en_US', scope: null, data: 'Test Product' }],
        },
        metadata: { workflow_status: 'proposal_waiting_for_approval' },
        proposal_review_status: {
          values: {
            name: [{ locale: 'en_US', scope: null, review_status: 'to_review' }],
          },
        },
      };

      mockHttpClient.get.mockResolvedValue({ data: mockProduct });

      const result = await api.getDraft(testUuid, { with_proposal_review_status: true });

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/products-uuid/${testUuid}/draft`, {
        params: { with_proposal_review_status: true },
      });

      expect(result.proposal_review_status?.values?.name?.[0].review_status).toBe('to_review');
    });
  });

  describe('search', () => {
    it('should send POST request with query body and pagination params', async () => {
      const mockResponse = {
        _links: {},
        current_page: 1,
        items_count: 1,
        _embedded: { items: [{ uuid: 'uuid1' }] },
      };
      mockHttpClient.post.mockResolvedValue({ data: mockResponse });

      const query = { search: 'filters', scope: 'ecommerce', with_completenesses: true };
      const params = { pagination_type: 'search_after' as const, limit: 10, with_count: true };

      const result = await api.search(query, params);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/rest/v1/products-uuid/search', query, { params });
      expect(result).toEqual(mockResponse);
    });

    it('should default to an empty body when no query is provided', async () => {
      const mockResponse = { _links: {}, current_page: 1, _embedded: { items: [] } };
      mockHttpClient.post.mockResolvedValue({ data: mockResponse });

      await api.search();

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/rest/v1/products-uuid/search', {}, { params: undefined });
    });
  });

  describe('inherited BaseApi methods', () => {
    it('should use the correct endpoint for get method', async () => {
      const mockProduct: ProductUuid = {
        uuid: testUuid,
        family: 'test_family',
        enabled: true,
        categories: ['category1'],
        groups: ['group1'],
        created: '2023-01-01T00:00:00Z',
        updated: '2023-01-02T00:00:00Z',
        values: {
          name: [{ locale: 'en_US', scope: null, data: 'Test Product' }],
        },
      };

      mockHttpClient.get.mockResolvedValue({ data: mockProduct });

      await api.get(testUuid);

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/products-uuid/${testUuid}`, {});
    });

    it('should use the correct endpoint for update method', async () => {
      const updateData: UpdateProductUuidRequest = {
        uuid: 'testUuid',
        values: { name: [{ locale: 'en_US', scope: null, data: 'Updated Product' }] },
      };

      mockHttpClient.patch.mockResolvedValue({ data: {} });

      await api.update(testUuid, updateData);

      expect(mockHttpClient.patch).toHaveBeenCalledWith(`/api/rest/v1/products-uuid/${testUuid}`, updateData, {
        params: undefined,
      });
    });

    it('should pass query params to the update method', async () => {
      const updateData: UpdateProductUuidRequest = {
        uuid: 'testUuid',
        values: { name: [{ locale: 'en_US', scope: null, data: 'Updated Product' }] },
      };

      mockHttpClient.patch.mockResolvedValue({ data: {} });

      await api.update(testUuid, updateData, { update_parent_values: true });

      expect(mockHttpClient.patch).toHaveBeenCalledWith(`/api/rest/v1/products-uuid/${testUuid}`, updateData, {
        params: { update_parent_values: true },
      });
    });

    it('should use the correct endpoint for create method', async () => {
      const createData = {
        uuid: testUuid,
        values: { name: [{ locale: 'en_US', scope: null, data: 'New Product' }] },
      };

      mockHttpClient.post.mockResolvedValue({ data: {} });

      await api.create(createData);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/rest/v1/products-uuid', createData, {
        params: undefined,
      });
    });

    it('should pass query params to the create method', async () => {
      const createData = {
        uuid: testUuid,
        values: { color: [{ locale: null, scope: null, data: 'red' }] },
      };

      mockHttpClient.post.mockResolvedValue({ data: {} });

      await api.create(createData, { create_missing_options: 'color' });

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/rest/v1/products-uuid', createData, {
        params: { create_missing_options: 'color' },
      });
    });
  });

  describe('getAssociations', () => {
    it('should call GET on the associations endpoint and return the response', async () => {
      const mockResponse = {
        _links: { self: { href: 'self' }, first: { href: 'first' } },
        _embedded: {
          items: [{ association_type: 'X_SELL', type: 'group', id: 'similar_boots' }],
        },
      };
      mockHttpClient.get.mockResolvedValue({ data: mockResponse });

      const result = await api.getAssociations(testUuid);

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/products-uuid/${testUuid}/associations`, {
        params: undefined,
      });
      expect(result).toEqual(mockResponse);
    });

    it('should pass the search, search_after and limit query parameters', async () => {
      mockHttpClient.get.mockResolvedValue({ data: { _links: {}, _embedded: { items: [] } } });
      const params = {
        search: '{"association_type":[{"operator":"IN","value":["X_SELL"]}]}',
        search_after: 'cursor',
        limit: 50,
      };

      await api.getAssociations(testUuid, params);

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/products-uuid/${testUuid}/associations`, {
        params,
      });
    });
  });

  describe('assignToSuppliers', () => {
    it('should POST the assignments to the assign-to-suppliers endpoint and return the response', async () => {
      const data = [{ product_uuid: testUuid, supplier_organization: 'acme' }];
      const mockResponse = [
        { line: 1, product_uuid: testUuid, supplier_organization: 'acme', status_code: 201, staged_product_uuid: 'x' },
      ];
      mockHttpClient.post.mockResolvedValue({ data: mockResponse });

      const result = await api.assignToSuppliers(data, { notify_users: true });

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/rest/v1/products-uuid/assign-to-suppliers', data, {
        params: { notify_users: true },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should propagate errors', async () => {
      mockHttpClient.post.mockRejectedValue(new Error('API error'));

      await expect(api.assignToSuppliers([])).rejects.toThrow('API error');
    });
  });
});
