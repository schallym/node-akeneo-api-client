import { AkeneoApiClient } from '../akeneo-api-client';
import {
  PaginatedResponse,
  StagedProduct,
  StagedProductUpsertRequestItem,
  StagedProductUpsertResponseItem,
} from '../../types';

export type StagedProductsSearchParams = {
  page?: number;
  limit?: number;
  with_count?: boolean;
  with_supplier_collaboration?: boolean;
  search?: string;
  pagination_type?: 'page' | 'search_after';
  search_after?: string;
  attributes?: string;
  locales?: string;
};

export class StagedProductsApi {
  private readonly endpoint: string;

  constructor(private readonly client: AkeneoApiClient) {
    this.endpoint = '/api/rest/v1/staged-products';
  }

  async list(params?: StagedProductsSearchParams): Promise<PaginatedResponse<StagedProduct>> {
    return this.client.httpClient.get(this.endpoint, { params }).then((response) => response.data);
  }

  /**
   * Create or update staged products in batch. Unlike the other bulk endpoints, Akeneo documents this one with a
   * plain JSON array body (`application/json`) and a JSON array response.
   */
  async updateOrCreateSeveral(data: StagedProductUpsertRequestItem[]): Promise<StagedProductUpsertResponseItem[]> {
    return this.client.httpClient.patch(this.endpoint, data).then((response) => response.data);
  }

  async delete(uuid: string): Promise<void> {
    await this.client.httpClient.delete(`${this.endpoint}/${uuid}`);
  }
}
