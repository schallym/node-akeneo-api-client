import { AkeneoApiClient } from '../../akeneo-api-client';
import { SdmJob } from '../../../types';

export type SdmJobGetParams = {
  supplier: string;
};

export type CreateSdmJobRequest = {
  file: Blob | string;
  supplier: string;
  fallback_supplier?: string;
  name?: string;
};

export type CreateSdmJobResponse = Pick<SdmJob, 'id' | 'supplier' | 'workflow'>;

export class SdmJobsApi {
  private readonly endpoint: string;

  constructor(private readonly client: AkeneoApiClient) {
    this.endpoint = '/api/rest/v1/sdm-workflows/{workflow_id}/jobs';
  }

  /** Get the status of an SDM job created for a supplier. */
  async get(workflowId: number, jobId: string, params: SdmJobGetParams): Promise<SdmJob> {
    return this.client.httpClient
      .get(`${this.completeEndpoint(workflowId)}/${jobId}`, { params })
      .then((response) => response.data);
  }

  /** Create an SDM job for a supplier by uploading a file to the given workflow. */
  async create(workflowId: number, data: CreateSdmJobRequest): Promise<CreateSdmJobResponse> {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('supplier', data.supplier);
    if (data.fallback_supplier !== undefined) {
      formData.append('fallback_supplier', data.fallback_supplier);
    }
    if (data.name !== undefined) {
      formData.append('name', data.name);
    }

    return this.client.httpClient
      .post(this.completeEndpoint(workflowId), formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((response) => response.data);
  }

  private completeEndpoint(workflowId: number): string {
    return this.endpoint.replace('{workflow_id}', String(workflowId));
  }
}
