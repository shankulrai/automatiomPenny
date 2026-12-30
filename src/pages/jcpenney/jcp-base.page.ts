import { expect } from '@playwright/test';
import { Timeouts } from '@config/timeouts';
import { BasePage } from '@core/base.page';

/** Base class for JCPenney pages. */
export abstract class JcpBasePage extends BasePage {
  public override async open(): Promise<void> {
    await this.openPath(this.path);
  }

  /** Content renders after navigation, so it gets the page-load limit, not the assertion limit. */
  public override async assertLoaded(): Promise<void> {
    await expect(this.pageReadyLocator).toBeVisible({ timeout: Timeouts.NAVIGATION });
  }

  /**
   * Third-party ads and trackers delay the `load` event by many seconds,
   * so rely on `assertLoaded()` to prove that the page is ready.
   */
  protected async openPath(path: string): Promise<void> {
    await this.step(`Open ${path}`, async () => {
      await this.page.goto(path, { waitUntil: 'domcontentloaded' });
      await this.assertLoaded();
    });
  }
}
