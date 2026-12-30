# Site: https://www.jcpenney.com/
# Automated in: tests/jcpenney/search.spec.ts
Feature: Product search
  As a JCPenney shopper
  I want to search for products and narrow the results
  So that I can quickly find something I want to buy

  Background:
    Given I am a guest shopper on the JCPenney home page

  @smoke @automated
  Scenario: JCP-SEARCH-001 Search with the Enter key
    When I type "towels" in the search box
    And I press Enter
    Then the results page heading shows "Towels"
    And the result count is greater than 0
    And products are listed

  @regression @automated
  Scenario: JCP-SEARCH-002 Search with the search icon
    When I type "towels" in the search box
    And I click the search icon
    Then the results page heading shows "Towels"
    And products are listed

  @regression @automated
  Scenario: JCP-SEARCH-003 Suggestions appear while typing
    When I type "towel" in the search box
    Then search suggestions are displayed
    And every suggestion contains "towel"

  @regression @automated
  Scenario: JCP-SEARCH-004 Search from a suggestion
    Given I have typed "towel" in the search box
    When I select the suggestion "towels"
    Then the results page heading shows "Towels"
    And products are listed

  @regression @automated
  Scenario: JCP-SEARCH-005 Clear the search box
    Given I have typed "towel" in the search box
    When I click "Clear"
    Then the search box is empty

  @regression @automated
  Scenario: JCP-SEARCH-006 Sort results by price, low to high
    Given I have searched for "towels"
    When I sort the results by "Price Low - High"
    Then the products are listed in ascending order of their lowest displayed price

  @regression @automated
  Scenario: JCP-SEARCH-007 Filter results by brand
    Given I have searched for "towels"
    When I filter by the brand "Avanti"
    Then the result count equals the number shown beside "Avanti" in the filter
    And the result count is lower than before

  @regression @automated
  Scenario: JCP-SEARCH-008 Go to the next page of results
    Given I have searched for "towels"
    When I click "Next"
    Then page 2 of the results is displayed
    And its first product differs from the first product on page 1

  @smoke @automated
  Scenario: JCP-SEARCH-009 Open a product from the results
    Given I have searched for "towels"
    When I open the first product
    Then the product page shows the same product name

  # Today: 96 unrelated products (mostly arcade games) are listed as normal results. The site has a
  # "Sorry, no products were found matching" page, but this term does not trigger it.
  @regression @manual @needs-clarification
  Scenario: JCP-SEARCH-010 Search for a term that matches nothing
    When I search for "zzqxjkvwpp"
    Then I am told that no products match "zzqxjkvwpp"
    And any alternative products are clearly labelled as suggestions

  # Today: the search is submitted and opens /s?searchTerm=+++
  @regression @manual @needs-clarification
  Scenario: JCP-SEARCH-011 Submit a search that contains only spaces
    When I type three spaces in the search box
    And I click the search icon
    Then no search is performed
    And I stay on the home page
