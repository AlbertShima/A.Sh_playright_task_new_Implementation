import { expect } from "@playwright/test";
import Ajv from "ajv";
import { postSchema, userSchema } from "../../api/schemas";
import { Then, When } from "../../fixtures";

// Every step holds its own request code: no API clients and no helper functions are called.
// The base URL comes from configuration (API_BASE_URL -> use.baseURL of the "api" project).

// ---------- Users ----------

When("Step {string} : I request the user with id {string}", async ({ request, scenarioData }, _step: string, id: string) => {
  const response = await request.get(`/users/${id}`);
  const text = await response.text();
  scenarioData.response = { status: response.status(), body: text ? JSON.parse(text) : undefined };
});

Then("Step {string} : The returned user has id {string}", async ({ scenarioData }, _step: string, id: string) => {
  expect((scenarioData.response?.body as { id: number }).id).toBe(Number(id));
});

// ---------- Posts ----------

When("Step {string} : I create a new post", async ({ request, scenarioData }, _step: string) => {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  scenarioData.payload = { userId: 1, title: `Automation post ${id}`, body: `Created by an automated test (${id})` };

  const response = await request.post("/posts", { data: scenarioData.payload });
  const text = await response.text();
  scenarioData.response = { status: response.status(), body: text ? JSON.parse(text) : undefined };
  scenarioData.created = scenarioData.response.body as typeof scenarioData.created;
});

Then("Step {string} : The created post contains the sent title, body and userId", async ({ scenarioData }, _step: string) => {
  expect(scenarioData.created).toMatchObject({ ...scenarioData.payload });
});

When("Step {string} : I request the created post", async ({ request, scenarioData }, _step: string) => {
  if (!scenarioData.created) throw new Error("No post was created in this scenario");

  const response = await request.get(`/posts/${scenarioData.created.id}`);
  const text = await response.text();
  scenarioData.response = { status: response.status(), body: text ? JSON.parse(text) : undefined };
});

When("Step {string} : I request the post with id {string}", async ({ request, scenarioData }, _step: string, id: string) => {
  const response = await request.get(`/posts/${id}`);
  const text = await response.text();
  scenarioData.response = { status: response.status(), body: text ? JSON.parse(text) : undefined };
});

// ---------- Generic ----------

Then("Step {string} : The response status is {int}", async ({ scenarioData }, _step: string, status: number) => {
  expect(scenarioData.response?.status).toBe(status);
});

Then("Step {string} : The response body matches the {string} schema", async ({ scenarioData }, _step: string, name: string) => {
  const schemas: Record<string, object> = { user: userSchema, post: postSchema };
  const schema = schemas[name];
  if (!schema) throw new Error(`Unknown schema "${name}". Known: ${Object.keys(schemas).join(", ")}`);

  // Validate the whole body against the schema; list every violated rule at once.
  const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);
  validate(scenarioData.response?.body);
  const errors: string[] = [];
  for (const e of validate.errors ?? []) {
    errors.push(`${e.instancePath || "/"} ${e.message ?? ""}`.trim());
  }

  expect(errors).toEqual([]);
});
