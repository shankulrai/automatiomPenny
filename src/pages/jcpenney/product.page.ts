import { expect, type Locator, type Page } from '@playwright/test';
import { JcpBasePage } from '@pages/jcpenney/jcp-base.page';

export class JcpProductPage extends JcpBasePage {
  protected readonly path = '/p';
  protected readonly pageReadyLocator: Locator;

  private readonly productName: Locator;

  constructor(page: Page) {
    super(page);
    this.productName = page.getByRole('heading', { level: 1 });
    this.pageReadyLocator = this.productName;
  }

  public async expectProduct(name: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/p\//);
    await expect(this.productName).toHaveText(name);
  }
}
