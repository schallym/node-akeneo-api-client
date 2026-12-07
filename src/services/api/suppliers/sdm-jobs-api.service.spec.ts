import { CreateSdmJobRequest, SdmJobsApi } from './sdm-jobs-api.service';
import { AkeneoApiClient } from '../../akeneo-api-client';
import { SdmJob } from '../../../types';

describe('SdmJobsApi', () => {
  const mockHttpClient = {
    get: jest.fn(),
    post: jest.fn(),
  };

  const mockClient = {
    httpClient: mockHttpClient,
  };

  const jobId = '0c2f7a8e-1b3d-4e5f-9a6b-7c8d9e0f1a2b';
  const mockJob: SdmJob = {
    id: jobId,
    supplier: 'ERP-4471',
    workflow: 42,
    status: 'in_progress',
    step: { name: 'Enrichment', type: 'enrichment', number: 2 },
  };

  let api: SdmJobsApi;

  beforeEach(() => {
    jest.clearAllMocks();
    api = new SdmJobsApi(mockClient as unknown as AkeneoApiClient);
  });

  describe('get', () => {
    it('should fetch the status of an SDM job', async () => {
      mockHttpClient.get.mockResolvedValue({ data: mockJob });

      const result = await api.get(42, jobId, { supplier: 'ERP-4471' });

      expect(mockHttpClient.get).toHaveBeenCalledWith(`/api/rest/v1/sdm-workflows/42/jobs/${jobId}`, {
        params: { supplier: 'ERP-4471' },
      });
      expect(result).toEqual(mockJob);
    });

    it('should handle errors when fetching an SDM job', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Not found'));

      await expect(api.get(42, 'bad', { supplier: 'ERP-4471' })).rejects.toThrow('Not found');
    });
  });

  describe('create', () => {
    it('should send a multipart POST request with all fields', async () => {
      const response = { id: jobId, supplier: 'ERP-4471', workflow: 42 };
      mockHttpClient.post.mockResolvedValue({ data: response });
      const data: CreateSdmJobRequest = {
        file: 'file-content',
        supplier: 'ERP-4471',
        fallback_supplier: 'ERP-0001',
        name: 'Spring catalog',
      };

      const result = await api.create(42, data);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/rest/v1/sdm-workflows/42/jobs', expect.any(FormData), {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const formData = mockHttpClient.post.mock.calls[0][1] as FormData;
      expect(formData.get('supplier')).toBe('ERP-4471');
      expect(formData.get('fallback_supplier')).toBe('ERP-0001');
      expect(formData.get('name')).toBe('Spring catalog');
      expect(formData.get('file')).toBe('file-content');
      expect(result).toEqual(response);
    });

    it('should omit the optional fields when not provided', async () => {
      mockHttpClient.post.mockResolvedValue({ data: { id: jobId, supplier: 'ERP-4471', workflow: 42 } });

      await api.create(42, { file: 'file-content', supplier: 'ERP-4471' });

      const formData = mockHttpClient.post.mock.calls[0][1] as FormData;
      expect(formData.has('fallback_supplier')).toBe(false);
      expect(formData.has('name')).toBe(false);
    });

    it('should handle errors when creating an SDM job', async () => {
      mockHttpClient.post.mockRejectedValue(new Error('API error'));

      await expect(api.create(42, { file: 'file-content', supplier: 'ERP-4471' })).rejects.toThrow('API error');
    });
  });
});
