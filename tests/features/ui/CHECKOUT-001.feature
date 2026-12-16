# Author: Albert Shima
# System under test: https://www.saucedemo.com
# The login form is used only once per user, by the "setup" project (tests/setup/auth.setup.ts).
# The step "I login : as <user> user" loads that saved session (storageState), so no credentials are typed here.

@ui
@CHECKOUT-001
Feature: CHECKOUT-001 Checkout overview totals agree with the item prices

  Scenario Outline: CHECKOUT-001 Checkout as <user>: item total, tax and total agree with the item prices
    #1 Open the application and log in
    When Step "1.1" : I go to application
    Then Step "1.2" : I login : as "<user>" user

    #2 Add two items
    When Step "2.1" : Add product "Sauce Labs Backpack" to the cart
    When Step "2.2" : Add product "Sauce Labs Fleece Jacket" to the cart
    Then Step "2.3" : The cart badge shows "2"

    #3 Go to the checkout overview
    When Step "3.1" : I open the cart and click Checkout
    When Step "3.2" : I submit the checkout information of a new customer
    Then Step "3.3" : The "Checkout: Overview" page is displayed

    #4 The added products are listed and the totals are calculated by the test from their prices
    Then Step "4.1" : The overview lists product "Sauce Labs Backpack"
    Then Step "4.2" : The overview lists product "Sauce Labs Fleece Jacket"
    Then Step "4.3" : Item total equals the sum of the item prices
    Then Step "4.4" : Tax equals the configured tax rate of the item total
    Then Step "4.5" : Total equals item total plus tax

    @smoke
    Examples: Standard user
      | user          |
      | standard_user |

    # KNOWN DEFECT: problem_user cannot complete checkout.
    # @fail = expected to fail: shown as a known failure in the report, the suite stays green.
    # If the bug gets fixed the scenario "unexpectedly passes" and turns red, so the tag must be removed.
    @regression @fail
    Examples: Problem user (known defect)
      | user         |
      | problem_user |
