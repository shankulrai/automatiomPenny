import { randomInt, randomUUID } from 'node:crypto';
import type { CreatePostRequest } from '@api/schemas/post.schema';

/** Builders for unique, collision-free test data. Override any field per test. */
export const DataFactory = {
  uniqueId(prefix = 'auto'): string {
    return `${prefix}-${randomUUID().slice(0, 8)}`;
  },

  post(overrides: Partial<CreatePostRequest> = {}): CreatePostRequest {
    return {
      userId: randomInt(1, 11),
      title: DataFactory.uniqueId('title'),
      body: `Generated body ${randomUUID()}`,
      ...overrides,
    };
  },
};
