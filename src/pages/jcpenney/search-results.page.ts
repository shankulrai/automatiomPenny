import { expect, type Locator, type Page } from '@playwright/test';
import { JcpBasePage } from '@pages/jcpenney/jcp-base.page';

export enum JcpSortOption {
  PRICE_ASC = 'Price Low - High',
}

export class JcpSearchResultsPage extends JcpBasePage {
  protected readonly path = '/s';
  protected readonly pageReadyLocator: Locator;

  private readonly heading: Locator;
  private readonly productTitles: Locator;
  private readonly productPrices: Locator;
  private readonly resultCount: Locator;
  private readonly sortDropdown: Locator;
  private readonly filters: Locator;
  private readonly nextButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByTestId('headerTag');
    // Scoped to the results: the "no products were found" page also lists recommended products.
    const results = page.getByTestId('gallery-product-list');
    this.productTitles = results.getByTestId('product-title');
    this.productPrices = results.getByTestId('product-price');
    this.resultCount = page.getByTestId('wrapper').getByText(/^[\d,]+ results?$/i);
    this.sortDropdown = page.getByTestId('sortDropdown-desktop-container');
    this.filters = page.getByTestId('filterAccordian-filterpanel');
    this.nextButton = page.getByTestId('product-pagination-right');
    this.pageReadyLocator = this.productTitles.first();
  }

  public async openFor(term: string): Promise<void> {
    await this.openPath(`${this.path}?searchTerm=${encodeURIComponent(term)}`);
  }

  public async sortBy(option: JcpSortOption): Promise<void> {
    await this.step(`Sort results by "${option}"`, async () => {
      await this.sortDropdown.getByRole('button').click();
      await this.sortDropdown.getByText(option, { exact: true }).click();
    });
  }

  /** Applies a brand filter and returns the product count shown beside the brand. */
  public async filterByBrand(brand: string): Promise<number> {
    return this.step(`Filter by brand "${brand}"`, async () => {
      await this.filters.getByRole('button', { name: 'brand', exact: true }).click();
      const option = this.filters
        .getByTestId('checkbox-label-label')
        .filter({ has: this.page.getByText(brand, { exact: true }) });
      const count = this.toNumber(await option.innerText());
      await option.click();
      return count;
    });
  }

  public async goToNextPage(): Promise<void> {
    await this.step('Go to the next page of results', async () => {
      await this.nextButton.click();
    });
  }

  public async openFirstProduct(): Promise<string> {
    return this.step('Open the first product', async () => {
      const name = await this.firstProductName();
      await this.productTitles.first().click();
      return name;
    });
  }

  public async totalResults(): Promise<number> {
    return this.toNumber(await this.resultCount.innerText());
  }

  public async firstProductName(): Promise<string> {
    return (await this.productTitles.first().innerText()).trim();
  }

  public async expectResultsFor(term: string): Promise<void> {
    await expect(this.heading).toHaveText(new RegExp(`^"${term}"$`, 'i'));
    await this.assertLoaded();
  }

  public async expectTotalResults(count: number): Promise<void> {
    await expect.poll(() => this.totalResults()).toBe(count);
  }

  public async expectPricesAscending(): Promise<void> {
    await expect(this.page).toHaveURL(/[?&]sort=LPLH/);
    await expect(async () => {
      const prices = await this.lowestPrices();
      expect(prices.length).toBeGreaterThan(1);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }).toPass({ timeout: 10_000 });
  }

  public async expectPageNumber(pageNumber: number): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`[?&]page=${pageNumber}(&|$)`));
  }

  public async expectFirstProductNotToBe(name: string): Promise<void> {
    await expect(this.productTitles.first()).not.toHaveText(name);
  }

  /** First amount on each card: the current price, or the low end of a price range. */
  private async lowestPrices(): Promise<number[]> {
    const raw = await this.productPrices.allInnerTexts();
    return raw.map((text) => this.toNumber(/\$[\d,.]+/.exec(text)?.[0] ?? ''));
  }

  /** Reads the last number in a text, so brand names containing digits are safe. */
  private toNumber(text: string): number {
    const match = text.match(/\d[\d,]*(\.\d+)?/g)?.at(-1);
    if (match === undefined) {
      throw new Error(`No number found in "${text}"`);
    }
    return Number(match.replaceAll(',', ''));
  }
}
