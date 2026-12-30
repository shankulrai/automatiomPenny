import { BasePage } from '@core/base.page';

/** Base class for JCPenney pages. */
export abstract class JcpBasePage extends BasePage {
  public override async open(): Promise<void> {
    await this.openPath(this.path);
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
