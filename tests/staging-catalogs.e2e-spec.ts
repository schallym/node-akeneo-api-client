import nock from 'nock';
import { AkeneoClient } from '../src';
import { baseUrl, setupAkeneoClient, setupNock, teardownNock } from './akeneo-client-test.utils';
import stagingCatalogMock from './mocks/staging-catalog.mock';

describe('StagingCatalogsApi E2E', () => {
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

  it('should fetch a paginated list of staging catalogs', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/staging-catalogs')
      .query({ page: 1, limit: 100, with_count: true })
      .reply(200, stagingCatalogMock.list);

    const result = await akeneoClient.stagingCatalogs.list({ page: 1, limit: 100, with_count: true });
    expect(result).toEqual(stagingCatalogMock.list);
  });

  it('should handle errors when listing staging catalogs', async () => {
    nock(baseUrl).get('/api/rest/v1/staging-catalogs').reply(500, { message: 'API error' });

    await expect(akeneoClient.stagingCatalogs.list()).rejects.toThrow();
  });
});
