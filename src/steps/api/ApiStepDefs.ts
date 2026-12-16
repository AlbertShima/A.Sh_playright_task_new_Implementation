import { expect } from "@playwright/test";
import Ajv from "ajv";
import { postSchema, userSchema } from "../../api/schemas";
import { Then, When } from "../../fixtures";

// Every step holds its own request code: no API clients and no helper functions are called.
// The base URL comes from configuration (API_BASE_URL -> use.baseURL of the "api" project).

// ---------- Users ----------

When("Step {string} : I request the user with id {int}", async ({ request, ctx }, _step: string, id: number) => {
  const response = await request.get(`/users/${id}`);
  const text = await response.text();
  ctx.response = { status: response.status(), body: text ? JSON.parse(text) : undefined };
});

Then("Step {string} : The returned user has id {int}", async ({ ctx }, _step: string, id: number) => {
  expect((ctx.response?.body as { id: number }).id).toBe(id);
});

// ---------- Posts ----------

When("Step {string} : I create a new post", async ({ request, ctx }, _step: string) => {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  ctx.payload = { userId: 1, title: `Automation post ${id}`, body: `Created by an automated test (${id})` };

  const response = await request.post("/posts", { data: ctx.payload });
  const text = await response.text();
  ctx.response = { status: response.status(), body: text ? JSON.parse(text) : undefined };
  ctx.created = ctx.response.body as typeof ctx.created;
});

Then("Step {string} : The created post contains the sent title, body and userId", async ({ ctx }, _step: string) => {
  expect(ctx.created).toMatchObject({ ...ctx.payload });
});

When("Step {string} : I request the created post", async ({ request, ctx }, _step: string) => {
  if (!ctx.created) throw new Error("No post was created in this scenario");

  const response = await request.get(`/posts/${ctx.created.id}`);
  const text = await response.text();
  ctx.response = { status: response.status(), body: text ? JSON.parse(text) : undefined };
});

When("Step {string} : I request the post with id {int}", async ({ request, ctx }, _step: string, id: number) => {
  const response = await request.get(`/posts/${id}`);
  const text = await response.text();
  ctx.response = { status: response.status(), body: text ? JSON.parse(text) : undefined };
});

// ---------- Generic ----------

Then("Step {string} : The response status is {int}", async ({ ctx }, _step: string, status: number) => {
  expect(ctx.response?.status).toBe(status);
});

Then("Step {string} : The response body matches the {string} schema", async ({ ctx }, _step: string, name: string) => {
  const schemas: Record<string, object> = { user: userSchema, post: postSchema };
  const schema = schemas[name];
  if (!schema) throw new Error(`Unknown schema "${name}". Known: ${Object.keys(schemas).join(", ")}`);

  // Validate the whole body against the schema; list every violated rule at once.
  const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);
  validate(ctx.response?.body);
  const errors: string[] = [];
  for (const e of validate.errors ?? []) {
    errors.push(`${e.instancePath || "/"} ${e.message ?? ""}`.trim());
  }

  expect(errors).toEqual([]);
});
