import { expect, type Locator, type Page } from '@playwright/test';
import { JcpBasePage } from '@pages/jcpenney/jcp-base.page';

export class JcpHomePage extends JcpBasePage {
  protected readonly path = '/';
  protected readonly pageReadyLocator: Locator;

  private readonly searchBox: Locator;
  private readonly searchIcon: Locator;
  private readonly clearButton: Locator;
  private readonly suggestions: Locator;

  constructor(page: Page) {
    super(page);
    this.searchBox = page.getByTestId('search-text-box');
    this.searchIcon = page.getByTestId('searchIconBlock');
    this.clearButton = page
      .getByTestId('typeaheadInputContainer')
      .getByRole('button', { name: 'Clear', exact: true });
    this.suggestions = page.getByTestId(/^predictive-search-list-/);
    this.pageReadyLocator = this.searchBox;
  }

  public async typeSearchTerm(term: string): Promise<void> {
    await this.step(`Type "${term}" in the search box`, async () => {
      await this.searchBox.click();
      // Suggestions react to key presses, so type like a user instead of using fill().
      await this.searchBox.pressSequentially(term, { delay: 50 });
    });
  }

  public async submitWithEnter(): Promise<void> {
    await this.step('Submit the search with Enter', async () => {
      await this.searchBox.press('Enter');
    });
  }

  public async submitWithIcon(): Promise<void> {
    await this.step('Submit the search with the search icon', async () => {
      await this.searchIcon.click();
    });
  }

  public async selectSuggestion(suggestion: string): Promise<void> {
    await this.step(`Select the suggestion "${suggestion}"`, async () => {
      await this.page.getByTestId(`predictive-search-list-${suggestion}`).click();
    });
  }

  public async clearSearch(): Promise<void> {
    await this.step('Clear the search box', async () => {
      await this.clearButton.click();
    });
  }

  public async expectSearchTerm(term: string): Promise<void> {
    await expect(this.searchBox).toHaveValue(term);
  }

  public async expectSuggestionsContaining(term: string): Promise<void> {
    await expect(this.suggestions.first()).toBeVisible();
    await expect(this.suggestions.filter({ hasNotText: new RegExp(term, 'i') })).toHaveCount(0);
  }
}
