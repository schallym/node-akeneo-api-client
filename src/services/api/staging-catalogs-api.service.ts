import { AkeneoApiClient } from '../akeneo-api-client';
import { PaginatedResponse, StagingCatalog } from '../../types';

export type StagingCatalogsSearchParams = {
  page?: number;
  limit?: number;
  with_count?: boolean;
};

export class StagingCatalogsApi {
  private readonly endpoint: string;

  constructor(private readonly client: AkeneoApiClient) {
    this.endpoint = '/api/rest/v1/staging-catalogs';
  }

  async list(params?: StagingCatalogsSearchParams): Promise<PaginatedResponse<StagingCatalog>> {
    return this.client.httpClient.get(this.endpoint, { params }).then((response) => response.data);
  }
}
