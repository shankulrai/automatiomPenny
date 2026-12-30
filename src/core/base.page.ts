import { expect, test, type Locator, type Page } from '@playwright/test';
import { createLogger, type Logger } from '@utils/logger';

/**
 * Base class for all page objects.
 * - Pages expose intent-revealing actions, never raw locators to tests.
 * - Every public action is wrapped in a Playwright `test.step` for readable reports.
 */
export abstract class BasePage {
  /** Path relative to `baseURL`. */
  protected abstract readonly path: string;
  /** Element that proves the page has finished loading. */
  protected abstract readonly pageReadyLocator: Locator;

  protected readonly logger: Logger;

  protected constructor(protected readonly page: Page) {
    this.logger = createLogger(this.constructor.name);
  }

  public async open(): Promise<void> {
    await this.step(`Open ${this.constructor.name}`, async () => {
      await this.page.goto(this.path);
      await this.assertLoaded();
    });
  }

  public async assertLoaded(): Promise<void> {
    await expect(this.pageReadyLocator).toBeVisible();
  }

  public async title(): Promise<string> {
    return this.page.title();
  }

  /** Wraps an action in a named report step and logs it. */
  protected async step<T>(name: string, body: () => Promise<T>): Promise<T> {
    this.logger.debug(name);
    return test.step(name, body, { box: true });
  }
}
