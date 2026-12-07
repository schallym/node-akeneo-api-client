import nock from 'nock';
import { CreateAttributeOptionRequest } from '../src/services/api';
import { Attribute, AttributeTypes } from '../src/types';
import attributeMock from './mocks/attribute.mock';
import { AkeneoClient } from '../src';
import { baseUrl, setupAkeneoClient, setupNock, teardownNock } from './akeneo-client-test.utils';

describe('keneoClient.attributes E2E', () => {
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

  it('should update or create several attributes', async () => {
    const attributes: Partial<Attribute>[] = [
      { code: 'attr1', type: AttributeTypes.TEXT, group: 'group1' },
      { code: 'attr2', type: AttributeTypes.NUMBER, group: 'group2' },
    ];

    nock(baseUrl).patch('/api/rest/v1/attributes').reply(200, attributeMock.updateCreateSeveralAttributeOptions);

    const result = await akeneoClient.attributes.updateOrCreateSeveral(attributes);

    expect(result).toEqual([
      {
        line: 1,
        code: 'attributeOption1',
        status_code: 200,
        message: 'Attribute option attributeOption1 updated successfully.',
      },
      {
        line: 2,
        code: 'attributeOption2',
        status_code: 201,
        message: 'Attribute option attributeOption2 created successfully.',
      },
    ]);
  });

  it('should get an attribute with its metadata', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/attributes/description')
      .query({ with_metadata: true })
      .reply(200, attributeMock.getAttributeWithMetadata);

    const result = await akeneoClient.attributes.get('description', { with_metadata: true });

    expect(result).toEqual(attributeMock.getAttributeWithMetadata);
    expect(result.attribute_metadata?.certifications).toEqual(['iso_9001', 'ce']);
  });

  it('should list attributes with their metadata', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/attributes')
      .query({ with_metadata: true })
      .reply(200, attributeMock.listAttributesWithMetadata);

    const result = await akeneoClient.attributes.list({ with_metadata: true });

    expect(result).toEqual(attributeMock.listAttributesWithMetadata);
    expect(result._embedded.items[0].attribute_metadata?.webshop_position).toBe(3);
  });

  it('should create an attribute with metadata values', async () => {
    nock(baseUrl)
      .post('/api/rest/v1/attributes', (body) => body.attribute_metadata.erp_code === 'ABC-12')
      .reply(201);

    await expect(
      akeneoClient.attributes.create({
        code: 'description',
        type: AttributeTypes.TEXTAREA,
        group: 'marketing',
        attribute_metadata: { erp_code: 'ABC-12' },
      }),
    ).resolves.toBeUndefined();
  });

  it('should update an attribute and clear a metadata value', async () => {
    nock(baseUrl)
      .patch('/api/rest/v1/attributes/description', (body) => body.attribute_metadata.legacy_code === null)
      .reply(204);

    await expect(
      akeneoClient.attributes.update('description', { attribute_metadata: { legacy_code: null, is_locked: false } }),
    ).resolves.toBeUndefined();
  });

  it('should list attribute options', async () => {
    const attributeCode = 'attr1';

    nock(baseUrl)
      .get(`/api/rest/v1/attributes/${attributeCode}/options`)
      .query({ page: 1, limit: 10 })
      .reply(200, attributeMock.listAttributeOptions);

    const result = await akeneoClient.attributes.listAttributeOptions(attributeCode, { page: 1, limit: 10 });

    expect(result).toEqual(attributeMock.listAttributeOptions);
  });

  it('should get an attribute option', async () => {
    const attributeCode = 'attr1';
    const optionCode = 'opt1';

    nock(baseUrl)
      .get(`/api/rest/v1/attributes/${attributeCode}/options/${optionCode}`)
      .reply(200, attributeMock.getAttributeOption);

    const result = await akeneoClient.attributes.getAttributeOption(attributeCode, optionCode);

    expect(result).toEqual(attributeMock.getAttributeOption);
  });

  it('should create an attribute option', async () => {
    const attributeCode = 'attr1';
    const data: CreateAttributeOptionRequest = { code: 'opt2' };
    const mockOption = { code: 'opt2', attribute: 'attr1', sort_order: 2, labels: {} };

    nock(baseUrl)
      .post(`/api/rest/v1/attributes/${attributeCode}/options`, (body) => body.code === 'opt2')
      .reply(201, mockOption);

    const result = await akeneoClient.attributes.createAttributeOption(attributeCode, data);

    expect(result).toEqual(mockOption);
  });

  it('should update an attribute option', async () => {
    const attributeCode = 'attr1';
    const optionCode = 'opt1';
    const data = { labels: { en_US: 'Option 1' } };

    nock(baseUrl)
      .patch(
        `/api/rest/v1/attributes/${attributeCode}/options/${optionCode}`,
        (body) => body.labels.en_US === 'Option 1',
      )
      .reply(204);

    await expect(
      akeneoClient.attributes.updateAttributeOption(attributeCode, optionCode, data),
    ).resolves.toBeUndefined();
  });

  it('should update or create several attribute options', async () => {
    const attributeCode = 'attr1';
    const options = [
      { code: 'opt1', labels: { en_US: 'Option 1' } },
      { code: 'opt2', labels: { en_US: 'Option 2' } },
    ];
    const mockResponse =
      JSON.stringify({ line: 1, code: 'opt1', status_code: 200, message: 'ok' }) +
      '\n' +
      JSON.stringify({ line: 2, code: 'opt2', status_code: 201, message: 'created' });

    nock(baseUrl).patch(`/api/rest/v1/attributes/${attributeCode}/options`).reply(200, mockResponse);

    const result = await akeneoClient.attributes.updateOrCreateSeveralAttributeOptions(attributeCode, options);

    expect(result).toEqual([
      { line: 1, code: 'opt1', status_code: 200, message: 'ok' },
      { line: 2, code: 'opt2', status_code: 201, message: 'created' },
    ]);
  });

  it('should list the options of a table column', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/attributes/nutrition/table-columns/ingredient/options')
      .query({ page: 1, limit: 10, with_count: true })
      .reply(200, attributeMock.listTableColumnOptions);

    const result = await akeneoClient.attributes.listTableColumnOptions('nutrition', 'ingredient', {
      page: 1,
      limit: 10,
      with_count: true,
    });

    expect(result).toEqual(attributeMock.listTableColumnOptions);
  });

  it('should get an option of a table column', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/attributes/nutrition/table-columns/ingredient/options/salt')
      .reply(200, attributeMock.getTableColumnOption);

    const result = await akeneoClient.attributes.getTableColumnOption('nutrition', 'ingredient', 'salt');

    expect(result).toEqual(attributeMock.getTableColumnOption);
  });

  it('should update or create an option of a table column', async () => {
    nock(baseUrl)
      .patch(
        '/api/rest/v1/attributes/nutrition/table-columns/ingredient/options/salt',
        (body) => body.code === 'salt' && body.labels.en_US === 'Salt',
      )
      .reply(201);

    await expect(
      akeneoClient.attributes.updateOrCreateTableColumnOption('nutrition', 'ingredient', 'salt', {
        code: 'salt',
        labels: { en_US: 'Salt' },
      }),
    ).resolves.toBeUndefined();
  });

  it('should update or create several options of a table column', async () => {
    nock(baseUrl)
      .patch('/api/rest/v1/attributes/nutrition/table-columns/ingredient/options')
      .matchHeader('Content-Type', 'application/vnd.akeneo.collection+json')
      .reply(200, attributeMock.updateOrCreateSeveralTableColumnOptions);

    const result = await akeneoClient.attributes.updateOrCreateSeveralTableColumnOptions('nutrition', 'ingredient', [
      { code: 'salt', labels: { en_US: 'Salt' } },
      { code: 'pepper', labels: { en_US: 'Pepper' } },
    ]);

    expect(result).toEqual([
      { line: 1, code: 'salt', status_code: 204 },
      { line: 2, code: 'pepper', status_code: 201 },
    ]);
  });

  it('should handle errors when fetching a table column option', async () => {
    nock(baseUrl)
      .get('/api/rest/v1/attributes/nutrition/table-columns/ingredient/options/unknown')
      .reply(404, { code: 404, message: 'Not found' });

    await expect(akeneoClient.attributes.getTableColumnOption('nutrition', 'ingredient', 'unknown')).rejects.toThrow();
  });

  it('should handle API errors gracefully', async () => {
    nock(baseUrl).patch('/api/rest/v1/attributes').reply(400, { code: 400, message: 'Bad request' });

    await expect(akeneoClient.attributes.updateOrCreateSeveral([{ code: 'bad' }])).rejects.toThrow();
  });
});
