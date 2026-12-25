import { PaginatedResponse, StagingCatalog } from '../../src';

const stagingCatalogMock: StagingCatalog = {
  code: 'suppliers',
  labels: { en_US: 'Suppliers', fr_FR: 'Fournisseurs' },
  type: 'external',
  configuration: { block_merge_on_conflict: false, delete_after_merge: true },
  created: '2026-10-01T09:00:00+00:00',
  updated: '2026-10-02T09:00:00+00:00',
  created_by: 'admin',
  updated_by: 'admin',
};

export default {
  get: stagingCatalogMock,
  list: {
    _embedded: { items: [stagingCatalogMock] },
    current_page: 1,
    items_count: 1,
    _links: {
      self: { href: '/api/rest/v1/staging-catalogs?page=1&limit=100' },
      first: { href: '/api/rest/v1/staging-catalogs?limit=100' },
    },
  } satisfies PaginatedResponse<StagingCatalog>,
};
