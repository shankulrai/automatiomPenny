import { expect, test } from '@fixtures/index';
import { DataFactory } from '@utils/data-factory';

test.describe('Posts API', { tag: '@api' }, () => {
  test('lists posts filtered by user', { tag: '@smoke' }, async ({ postsService }) => {
    const posts = await postsService.list({ userId: 1 });

    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((post) => post.userId === 1)).toBe(true);
  });

  test('fetches a single post by id', { tag: '@regression' }, async ({ postsService }) => {
    const post = await postsService.getById(1);

    expect(post.id).toBe(1);
  });

  test('creates a post', { tag: '@regression' }, async ({ postsService }) => {
    const payload = DataFactory.post();

    const created = await postsService.create(payload);

    expect(created).toMatchObject(payload);
    expect(created.id).toBeGreaterThan(0);
  });

  test('returns 404 for an unknown post', { tag: '@regression' }, async ({ apiClient }) => {
    const response = await apiClient.raw('GET', '/posts/999999');

    expect(response.status()).toBe(404);
  });
});
