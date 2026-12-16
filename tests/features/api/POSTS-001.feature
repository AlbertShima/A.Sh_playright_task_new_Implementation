# Author: Albert Shima
# System under test: https://jsonplaceholder.typicode.com

@api
@POSTS-001
Feature: POSTS-001 Create and read back a post

  # jsonplaceholder is a FAKE backend: POST returns 201 with a new id (101), but nothing is stored,
  # so GET /posts/{newId} returns 404.
  # Decision: assert the create contract fully, and pin the observed non-persistence in step 2.2.
  # Against a real backend, step 2.2 would be: status 200 + same title, body and userId.
  # If 2.2 starts failing, the service has begun to persist data and the scenario should be updated.
  @regression @service-limitation
  Scenario: POSTS-001 Create a post and read it back
    #1 Create
    When Step "1.1" : I create a new post
    Then Step "1.2" : The response status is 201
    Then Step "1.3" : The response body matches the "post" schema
    Then Step "1.4" : The created post contains the sent title, body and userId

    #2 Read back
    When Step "2.1" : I request the created post
    Then Step "2.2" : The response status is 404

  @smoke
  Scenario: POSTS-001 An existing post can be read and matches the post schema
    When Step "1.1" : I request the post with id "1"
    Then Step "1.2" : The response status is 200
    Then Step "1.3" : The response body matches the "post" schema
