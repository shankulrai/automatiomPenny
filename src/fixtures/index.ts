import { test as base, expect } from '@playwright/test';
import { env } from '@config/env';
import { Timeouts } from '@config/timeouts';
import { ApiClient } from '@api/api.client';
import { PostsService } from '@api/services/posts.service';
import { JcpHomePage } from '@pages/jcpenney/home.page';
import { JcpProductPage } from '@pages/jcpenney/product.page';
import { JcpSearchResultsPage } from '@pages/jcpenney/search-results.page';

interface PageFixtures {
  jcpHomePage: JcpHomePage;
  jcpSearchResultsPage: JcpSearchResultsPage;
  jcpProductPage: JcpProductPage;
}

interface ApiFixtures {
  apiClient: ApiClient;
  postsService: PostsService;
}

/**
 * Single entry point for tests: `import { test, expect } from '@fixtures/index'`.
 * Fixtures are lazy — a test only pays for what it destructures.
 */
export const test = base.extend<PageFixtures & ApiFixtures>({
  jcpHomePage: async ({ page }, use) => {
    await use(new JcpHomePage(page));
  },
  jcpSearchResultsPage: async ({ page }, use) => {
    await use(new JcpSearchResultsPage(page));
  },
  jcpProductPage: async ({ page }, use) => {
    await use(new JcpProductPage(page));
  },

  apiClient: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: env.API_BASE_URL,
      timeout: Timeouts.API_REQUEST,
      extraHTTPHeaders: { Accept: 'application/json' },
    });
    await use(new ApiClient(context));
    await context.dispose();
  },
  postsService: async ({ apiClient }, use) => {
    await use(new PostsService(apiClient));
  },
});

export { expect };
