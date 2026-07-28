import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  isExtensionAuthSource,
  notifyExtensionIfPresent,
  notifyExtensionOfBillingUpdate,
  rememberExtensionBillingSource,
} from "../lib/extension-auth.ts";

const originalWindow = globalThis.window;
const originalChrome = globalThis.chrome;

afterEach(() => {
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;
  if (originalChrome === undefined) delete globalThis.chrome;
  else globalThis.chrome = originalChrome;
});

test("normal website auth does not message the extension", () => {
  const messages = [];
  globalThis.window = { location: { search: "" } };
  globalThis.chrome = {
    runtime: {
      sendMessage(...args) {
        messages.push(args);
      },
    },
  };

  assert.equal(isExtensionAuthSource(), false);
  notifyExtensionIfPresent("access", "refresh");
  assert.deepEqual(messages, []);
});

test("extension-sourced auth sends the valid token pair to the real extension ID", () => {
  let sent;
  globalThis.window = { location: { search: "?source=extension" } };
  globalThis.chrome = {
    runtime: {
      sendMessage(extensionId, message, callback) {
        sent = { extensionId, message };
        callback({ ok: true });
      },
    },
  };

  assert.equal(isExtensionAuthSource(), true);
  assert.doesNotThrow(() => notifyExtensionIfPresent("access", "refresh"));
  assert.deepEqual(sent, {
    extensionId: "bbngfpecpbmidilocikpfgjlcjpmgbci",
    message: {
      type: "WATCHSEQ_AUTH",
      accessToken: "access",
      refreshToken: "refresh",
    },
  });
});

test("extension-sourced auth remains safe when Chrome APIs are unavailable", () => {
  globalThis.window = { location: { search: "?source=extension" } };
  delete globalThis.chrome;

  assert.doesNotThrow(() => notifyExtensionIfPresent("access", "refresh"));
});

function sessionStorageStub() {
  const values = new Map();
  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}

test("extension billing success sends exactly one update after the provider redirect", () => {
  const messages = [];
  globalThis.window = {
    location: { search: "?source=extension" },
    sessionStorage: sessionStorageStub(),
  };
  globalThis.chrome = {
    runtime: {
      sendMessage(extensionId, message, callback) {
        messages.push({ extensionId, message });
        callback();
      },
    },
  };

  rememberExtensionBillingSource();
  globalThis.window.location.search = "";
  notifyExtensionOfBillingUpdate();
  notifyExtensionOfBillingUpdate();

  assert.deepEqual(messages, [{
    extensionId: "bbngfpecpbmidilocikpfgjlcjpmgbci",
    message: { type: "WATCHSEQ_BILLING_UPDATED" },
  }]);
});

test("normal billing success is a no-op and missing Chrome APIs are safe", () => {
  const messages = [];
  globalThis.window = {
    location: { search: "" },
    sessionStorage: sessionStorageStub(),
  };
  globalThis.chrome = {
    runtime: {
      sendMessage(...args) {
        messages.push(args);
      },
    },
  };

  rememberExtensionBillingSource();
  notifyExtensionOfBillingUpdate();
  assert.deepEqual(messages, []);

  globalThis.window.location.search = "?source=extension";
  delete globalThis.chrome;
  assert.doesNotThrow(() => notifyExtensionOfBillingUpdate());
});
