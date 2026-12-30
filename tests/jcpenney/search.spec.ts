import { expect, test } from '@fixtures/index';
import { JcpSortOption } from '@pages/jcpenney/search-results.page';

// Manual BDD cases: test-cases/jcpenney/search.feature
const SEARCH_TERM = 'towels';
const PARTIAL_TERM = 'towel';
const BRAND = 'Avanti';

test.describe('JCPenney search box', { tag: '@search' }, () => {
  test.beforeEach(async ({ jcpHomePage }) => {
    await jcpHomePage.open();
  });

  test(
    'JCP-SEARCH-001 search with the Enter key',
    { tag: '@smoke' },
    async ({ jcpHomePage, jcpSearchResultsPage }) => {
      await jcpHomePage.typeSearchTerm(SEARCH_TERM);
      await jcpHomePage.submitWithEnter();

      await jcpSearchResultsPage.expectResultsFor(SEARCH_TERM);
      expect(await jcpSearchResultsPage.totalResults()).toBeGreaterThan(0);
    },
  );

  test(
    'JCP-SEARCH-002 search with the search icon',
    { tag: '@regression' },
    async ({ jcpHomePage, jcpSearchResultsPage }) => {
      await jcpHomePage.typeSearchTerm(SEARCH_TERM);
      await jcpHomePage.submitWithIcon();

      await jcpSearchResultsPage.expectResultsFor(SEARCH_TERM);
    },
  );

  test(
    'JCP-SEARCH-003 suggestions appear while typing',
    { tag: '@regression' },
    async ({ jcpHomePage }) => {
      await jcpHomePage.typeSearchTerm(PARTIAL_TERM);

      await jcpHomePage.expectSuggestionsContaining(PARTIAL_TERM);
    },
  );

  test(
    'JCP-SEARCH-004 search from a suggestion',
    { tag: '@regression' },
    async ({ jcpHomePage, jcpSearchResultsPage }) => {
      await jcpHomePage.typeSearchTerm(PARTIAL_TERM);
      await jcpHomePage.selectSuggestion(SEARCH_TERM);

      await jcpSearchResultsPage.expectResultsFor(SEARCH_TERM);
    },
  );

  test('JCP-SEARCH-005 clear the search box', { tag: '@regression' }, async ({ jcpHomePage }) => {
    await jcpHomePage.typeSearchTerm(PARTIAL_TERM);
    await jcpHomePage.expectSearchTerm(PARTIAL_TERM);
    await jcpHomePage.clearSearch();

    await jcpHomePage.expectSearchTerm('');
  });
});

test.describe('JCPenney search results', { tag: '@search' }, () => {
  test.beforeEach(async ({ jcpSearchResultsPage }) => {
    await jcpSearchResultsPage.openFor(SEARCH_TERM);
  });

  test(
    'JCP-SEARCH-006 sort results by price, low to high',
    { tag: '@regression' },
    async ({ jcpSearchResultsPage }) => {
      await jcpSearchResultsPage.sortBy(JcpSortOption.PRICE_ASC);

      await jcpSearchResultsPage.expectPricesAscending();
    },
  );

  test(
    'JCP-SEARCH-007 filter results by brand',
    { tag: '@regression' },
    async ({ jcpSearchResultsPage }) => {
      const totalBefore = await jcpSearchResultsPage.totalResults();
      const brandCount = await jcpSearchResultsPage.filterByBrand(BRAND);

      expect(brandCount).toBeLessThan(totalBefore);
      await jcpSearchResultsPage.expectTotalResults(brandCount);
    },
  );

  test(
    'JCP-SEARCH-008 go to the next page of results',
    { tag: '@regression' },
    async ({ jcpSearchResultsPage }) => {
      const firstPageProducts = await jcpSearchResultsPage.productNames();
      await jcpSearchResultsPage.goToNextPage();

      await jcpSearchResultsPage.expectPageNumber(2);
      await jcpSearchResultsPage.expectProductsToDifferFrom(firstPageProducts);
    },
  );

  test(
    'JCP-SEARCH-009 open a product from the results',
    { tag: '@smoke' },
    async ({ jcpSearchResultsPage, jcpProductPage }) => {
      const productName = await jcpSearchResultsPage.openFirstProduct();

      await jcpProductPage.expectProduct(productName);
    },
  );
});
