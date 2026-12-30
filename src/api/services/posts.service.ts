import type { ApiClient } from '@api/api.client';
import {
  postListSchema,
  postSchema,
  type CreatePostRequest,
  type Post,
} from '@api/schemas/post.schema';

/** Domain service for the /posts resource. Tests talk to services, not to raw HTTP. */
export class PostsService {
  private static readonly RESOURCE = '/posts';

  constructor(private readonly client: ApiClient) {}

  public async list(filter?: { userId?: number }): Promise<Post[]> {
    return this.client.get(PostsService.RESOURCE, postListSchema, filter && { params: filter });
  }

  public async getById(id: number): Promise<Post> {
    return this.client.get(`${PostsService.RESOURCE}/${id}`, postSchema);
  }

  public async create(payload: CreatePostRequest): Promise<Post> {
    return this.client.post(PostsService.RESOURCE, postSchema, { data: payload });
  }

  public async update(id: number, payload: Partial<CreatePostRequest>): Promise<Post> {
    return this.client.patch(`${PostsService.RESOURCE}/${id}`, postSchema, { data: payload });
  }

  public async remove(id: number): Promise<void> {
    await this.client.delete(`${PostsService.RESOURCE}/${id}`);
  }
}
