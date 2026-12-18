import { AkeneoApiClient } from '../akeneo-api-client';
import { BusinessUnit } from '../../types';

/**
 * Body of `POST /api/rest/v1/business-units`.
 * `groups` and `accessible_groups` are required (they may be empty); `accessible_groups` must be among `groups`.
 * Labels set to `null` are removed; labels, groups and roles that are not given are kept on update.
 * When `accessible_roles` is empty or omitted, the business unit does not restrict the roles.
 */
export type CreateOrUpdateBusinessUnitRequest = Partial<Pick<BusinessUnit, 'labels' | 'accessible_roles'>> &
  Required<Pick<BusinessUnit, 'code' | 'groups' | 'accessible_groups'>> & {
    /**
     * @deprecated Former name of `accessible_roles`. Sending both is rejected.
     */
    roles?: string[];
  };

export class BusinessUnitsApi {
  private readonly endpoint: string;

  constructor(private readonly client: AkeneoApiClient) {
    this.endpoint = '/api/rest/v1/business-units';
  }

  /** Get the list of all the business units (not paginated). */
  async list(): Promise<BusinessUnit[]> {
    return this.client.httpClient.get(this.endpoint).then((response) => response.data);
  }

  /** Create a new business unit, or update the business unit with the given code if it already exists. */
  async createOrUpdate(data: CreateOrUpdateBusinessUnitRequest): Promise<BusinessUnit> {
    return this.client.httpClient.post(this.endpoint, data).then((response) => response.data);
  }
}
