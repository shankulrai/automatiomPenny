import { test, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { z } from 'zod';
import { createLogger } from '@utils/logger';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  readonly params?: Record<string, string | number | boolean>;
  readonly headers?: Record<string, string>;
  readonly data?: unknown;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly url: string,
    public readonly body: string,
  ) {
    super(`HTTP ${status} for ${url}: ${body.slice(0, 500)}`);
    this.name = 'ApiError';
  }
}

/**
 * Thin, typed wrapper over Playwright's APIRequestContext.
 * Every response body is validated against a Zod schema (contract testing for free).
 */
export class ApiClient {
  private readonly logger = createLogger(ApiClient.name);

  constructor(private readonly request: APIRequestContext) {}

  public async get<S extends z.ZodType>(
    url: string,
    schema: S,
    options?: RequestOptions,
  ): Promise<z.infer<S>> {
    return this.send('GET', url, schema, options);
  }

  public async post<S extends z.ZodType>(
    url: string,
    schema: S,
    options?: RequestOptions,
  ): Promise<z.infer<S>> {
    return this.send('POST', url, schema, options);
  }

  public async put<S extends z.ZodType>(
    url: string,
    schema: S,
    options?: RequestOptions,
  ): Promise<z.infer<S>> {
    return this.send('PUT', url, schema, options);
  }

  public async patch<S extends z.ZodType>(
    url: string,
    schema: S,
    options?: RequestOptions,
  ): Promise<z.infer<S>> {
    return this.send('PATCH', url, schema, options);
  }

  /** Returns the raw response, for status-code and negative-path assertions. */
  public async raw(
    method: HttpMethod,
    url: string,
    options?: RequestOptions,
  ): Promise<APIResponse> {
    this.logger.debug(`${method} ${url}`, options?.params);
    return this.request.fetch(url, { method, ...options });
  }

  public async delete(url: string, options?: RequestOptions): Promise<void> {
    await test.step(`DELETE ${url}`, async () => {
      const response = await this.raw('DELETE', url, options);
      await this.ensureOk(response);
    });
  }

  private async send<S extends z.ZodType>(
    method: HttpMethod,
    url: string,
    schema: S,
    options?: RequestOptions,
  ): Promise<z.infer<S>> {
    return test.step(`${method} ${url}`, async () => {
      const response = await this.raw(method, url, options);
      await this.ensureOk(response);
      return schema.parse(await response.json());
    });
  }

  private async ensureOk(response: APIResponse): Promise<void> {
    if (!response.ok()) {
      throw new ApiError(response.status(), response.url(), await response.text());
    }
  }
}
