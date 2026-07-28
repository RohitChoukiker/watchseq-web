import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { loginRequest, signupRequest } from "../lib/api.ts";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function captureRequest() {
  let request;
  globalThis.fetch = async (url, init) => {
    request = { url, init };
    return new Response(JSON.stringify({ access_token: "access", refresh_token: "refresh" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
  return () => request;
}

test("login submits credentials only to POST /auth/login", async () => {
  const captured = captureRequest();

  await loginRequest("login@example.com", "login-password");

  const request = captured();
  assert.equal(request.url, "http://localhost:8000/auth/login");
  assert.equal(request.init.method, "POST");
  assert.deepEqual(JSON.parse(request.init.body), {
    email: "login@example.com",
    password: "login-password",
  });
});

test("signup submits credentials only to POST /auth/signup", async () => {
  const captured = captureRequest();

  await signupRequest("signup@example.com", "signup-password");

  const request = captured();
  assert.equal(request.url, "http://localhost:8000/auth/signup");
  assert.equal(request.init.method, "POST");
  assert.deepEqual(JSON.parse(request.init.body), {
    email: "signup@example.com",
    password: "signup-password",
  });
});

test("signup surfaces the backend duplicate-account message", async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({
    detail: "An account with this email already exists. Log in instead.",
  }), {
    status: 409,
    headers: { "Content-Type": "application/json" },
  });

  await assert.rejects(
    signupRequest("existing@example.com", "signup-password"),
    (error) => {
      assert.equal(error.status, 409);
      assert.equal(
        error.message,
        "An account with this email already exists. Log in instead.",
      );
      return true;
    },
  );
});
