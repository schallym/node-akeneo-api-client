import { ProductModelsApi } from './product-models-api.service';
import { AkeneoApiClient } from '../';
import { ProductModelType } from '../../types';

jest.mock('../akeneo-api-client');

describe('ProductModelsApi', () => {
  const mockHttpClient = {
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  };

  const mockClient = {
    httpClient: mockHttpClient,
  };

  let api: ProductModelsApi;
  const testCode = 'test_product_model_123';

  beforeEach(() => {
    jest.clearAllMocks();
    api = new ProductModelsApi(mockClient as unknown as AkeneoApiClient);
  });

  describe('updateOrCreateSeveral', () => {
    it('should send PATCH request with correctly formatted data', async () => {
      // Prepare test data
      const productModels = [
        {
          code: 'model1',
          family: 'shoes',
          family_variant: 'shoes_size',
          values: { color: [{ locale: null, scope: null, data: 'red' }] },
        },
        {
          code: 'model2',
          family: 'shoes',
          family_variant: 'shoes_size',
          values: { color: [{ locale: null, scope: null, data: 'blue' }] },
        },
      ];

      // Mock response
      const mockResponseData =
        '{"line":1,"code":"model1","status_code":201,"message":"Created"}\n' +
        '{"line":2,"code":"model2","status_code":201,"message":"Created"}';

      mockHttpClient.patch.mockResolvedValue({ data: mockResponseData });

      // Call method
      const result = await api.updateOrCreateSeveral(productModels);

      // Verify HTTP call
      expect(mockHttpClient.patch).toHaveBeenCalledWith(
        '/api/rest/v1/product-models',
        JSON.stringify(productModels[0]) + '\n' + JSON.stringify(productModels[1]),
        {
          headers: {
            'Content-Type': 'application/vnd.akeneo.collection+json',
          },
        },
      );

      // Verify result
      expect(result).toEqual([
        { line: 1, code: 'model1', status_code: 201, message: 'Created' },
        { line: 2, code: 'model2', status_code: 201, message: 'Created' },
      ]);
    });

    it('should send PATCH request with correct data and parse response with non string response', async () => {
      const productModel = {
        code: 'model1',
        family: 'shoes',
        family_variant: 'shoes_size',
        values: { color: [{ locale: null, scope: null, data: 'red' }] },
      };

      const mockResponseData = { line: 1, code: 'model1', status_code: 201, message: 'Created' };

      mockHttpClient.patch.mockResolvedValue({ data: mockResponseData });

      const result = await api.updateOrCreateSeveral([productModel]);

      expect(mockHttpClient.patch).toHaveBeenCalledWith('/api/rest/v1/product-models', JSON.stringify(productModel), {
        headers: {
          'Content-Type': 'application/vnd.akeneo.collection+json',
        },
      });

      expect(result).toEqual([{ line: 1, code: 'model1', status_code: 201, message: 'Created' }]);
    });

    it('should handle API errors gracefully', async () => {
      mockHttpClient.patch.mockRejectedValue(new Error('Bad request'));

      await expect(api.updateOrCreateSeveral([{ code: 'bad_model' }])).rejects.toThrow('Bad request');
    });
  });

  describe('submitDraftForApproval', () => {
    it('should send POST request to submit draft', async () => {
      mockHttpClient.post.mockResolvedValue({ data: {} });

      await api.submitDraftForApproval(testCode);

      expect(mockHttpClient.post).toHaveBeenCalledWith(`/api/rest/v1/product-models/${testCode}/proposal`, {});
    });
  });

  describe('getDraft', () => {
    it('should send GET request and return draft product model', async () => {
      const mockProductModel: ProductModelType = {
        code: testCode,
        family: 'test_family',
        family_variant: 'test_variant',
        categories: ['category1'],
        created: '2023-01-01T00:00:00Z',
        updated: '2023-01-02T00:00:00Z',
        values: {
          name: [{ locale: 'en_US', scope: null, data: 'Test Product Model' }],
        },
      };

      mockHttpClient.get.mockResolvedValue({ data: mockProductModel });

      const result = await api.getDraft(testCode);

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/product-models/${testCode}/draft`, {
        params: undefined,
      });

      expect(result).toEqual(mockProductModel);
    });

    it('should forward the with_proposal_review_status param and return the review statuses', async () => {
      const mockProductModel: ProductModelType = {
        code: testCode,
        family: 'test_family',
        family_variant: 'test_variant',
        categories: ['category1'],
        created: '2023-01-01T00:00:00Z',
        updated: '2023-01-02T00:00:00Z',
        values: {
          name: [{ locale: 'en_US', scope: null, data: 'Test Product Model' }],
        },
        metadata: { workflow_status: 'proposal_waiting_for_approval' },
        proposal_review_status: {
          values: {
            name: [{ locale: 'en_US', scope: null, review_status: 'draft' }],
          },
        },
      };

      mockHttpClient.get.mockResolvedValue({ data: mockProductModel });

      const result = await api.getDraft(testCode, { with_proposal_review_status: true });

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/product-models/${testCode}/draft`, {
        params: { with_proposal_review_status: true },
      });

      expect(result.proposal_review_status?.values?.name?.[0].review_status).toBe('draft');
    });
  });

  describe('inherited BaseApi methods', () => {
    it('should use the correct endpoint for get method', async () => {
      const mockProductModel: ProductModelType = {
        code: testCode,
        family: 'test_family',
        family_variant: 'test_variant',
        categories: ['category1'],
        created: '2023-01-01T00:00:00Z',
        updated: '2023-01-02T00:00:00Z',
        values: {
          name: [{ locale: 'en_US', scope: null, data: 'Test Product Model' }],
        },
      };

      mockHttpClient.get.mockResolvedValue({ data: mockProductModel });

      await api.get(testCode);

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/product-models/${testCode}`, {});
    });

    it('should forward the with_product_uuids_associations param to the get method', async () => {
      const mockProductModel: ProductModelType = {
        code: testCode,
        family: 'test_family',
        family_variant: 'test_variant',
        categories: ['category1'],
        created: '2023-01-01T00:00:00Z',
        updated: '2023-01-02T00:00:00Z',
        values: {},
        associations: {
          X_SELL: {
            groups: [],
            products: ['3f1f9d5a-4e0c-4d5b-8a24-7f4b1f1a5f11'],
            product_models: [],
          },
        },
      };

      mockHttpClient.get.mockResolvedValue({ data: mockProductModel });

      const result = await api.get(testCode, { with_product_uuids_associations: true });

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/product-models/${testCode}`, {
        params: { with_product_uuids_associations: true },
      });
      expect(result.associations?.X_SELL.products).toEqual(['3f1f9d5a-4e0c-4d5b-8a24-7f4b1f1a5f11']);
    });

    it('should forward the with_product_uuids_associations param to the list method', async () => {
      mockHttpClient.get.mockResolvedValue({ data: { _embedded: { items: [] }, current_page: 1 } });

      await api.list({ with_product_uuids_associations: true });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/rest/v1/product-models', {
        params: { with_product_uuids_associations: true },
      });
    });

    it('should use the correct endpoint for update method', async () => {
      const updateData = {
        values: { name: [{ locale: 'en_US', scope: null, data: 'Updated Product Model' }] },
      };

      mockHttpClient.patch.mockResolvedValue({ data: {} });

      await api.update(testCode, updateData);

      expect(mockHttpClient.patch).toHaveBeenCalledWith(`/api/rest/v1/product-models/${testCode}`, updateData, {
        params: undefined,
      });
    });

    it('should pass query params to the update method', async () => {
      const updateData = {
        values: { name: [{ locale: 'en_US', scope: null, data: 'Updated Product Model' }] },
      };

      mockHttpClient.patch.mockResolvedValue({ data: {} });

      await api.update(testCode, updateData, { create_missing_options: 'color' });

      expect(mockHttpClient.patch).toHaveBeenCalledWith(`/api/rest/v1/product-models/${testCode}`, updateData, {
        params: { create_missing_options: 'color' },
      });
    });

    it('should use the correct endpoint for create method', async () => {
      const createData = {
        code: testCode,
        family: 'test_family',
        family_variant: 'test_variant',
      };

      mockHttpClient.post.mockResolvedValue({ data: {} });

      await api.create(createData);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/rest/v1/product-models', createData, {
        params: undefined,
      });
    });

    it('should pass query params to the create method', async () => {
      const createData = {
        code: testCode,
        family: 'test_family',
        family_variant: 'test_variant',
      };

      mockHttpClient.post.mockResolvedValue({ data: {} });

      await api.create(createData, { create_missing_options: 'color' });

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/rest/v1/product-models', createData, {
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

      const result = await api.getAssociations(testCode);

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/product-models/${testCode}/associations`, {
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

      await api.getAssociations(testCode, params);

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/product-models/${testCode}/associations`, {
        params,
      });
    });
  });

  describe('assignToSuppliers', () => {
    it('should POST the assignments to the assign-to-suppliers endpoint and return the response', async () => {
      const data = [{ product_model_code: testCode, supplier_organization: 'acme' }];
      const mockResponse = [
        {
          line: 1,
          product_model_code: testCode,
          supplier_organization: 'acme',
          status_code: 200,
          products: [{ product_uuid: 'uuid1', status_code: 201, staged_product_uuid: 'staged1' }],
          product_models: [{ product_model_code: testCode, status_code: 201, staged_product_model_uuid: 'staged2' }],
        },
      ];
      mockHttpClient.post.mockResolvedValue({ data: mockResponse });

      const result = await api.assignToSuppliers(data);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/rest/v1/product-models/assign-to-suppliers', data, {
        params: undefined,
      });
      expect(result).toEqual(mockResponse);
    });

    it('should propagate errors', async () => {
      mockHttpClient.post.mockRejectedValue(new Error('API error'));

      await expect(api.assignToSuppliers([], { notify_users: false })).rejects.toThrow('API error');
    });
  });
});
