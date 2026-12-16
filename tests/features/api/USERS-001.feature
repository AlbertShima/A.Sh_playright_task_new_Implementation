# Author: Albert Shima
# System under test: https://jsonplaceholder.typicode.com

@api
@USERS-001
Feature: USERS-001 Users API contract

  @smoke
  Scenario Outline: USERS-001 GET /users/<id> matches the user schema
    When Step "1.1" : I request the user with id "<id>"
    Then Step "1.2" : The response status is 200
    Then Step "1.3" : The response body matches the "user" schema
    Then Step "1.4" : The returned user has id "<id>"

    Examples:
      | id |
      | 1  |
      | 5  |
      | 10 |

  @regression
  Scenario: USERS-001 GET /users/{id} for an unknown user returns 404
    When Step "1.1" : I request the user with id "999999"
    Then Step "1.2" : The response status is 404
