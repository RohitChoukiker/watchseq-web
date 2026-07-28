const EXTENSION_ID = "bbngfpecpbmidilocikpfgjlcjpmgbci";
const EXTENSION_BILLING_SOURCE_KEY = "watchseq_extension_billing_source";

type ChromeRuntime = {
  lastError?: { message?: string };
  sendMessage: (
    extensionId: string,
    message:
      | {
          type: "WATCHSEQ_AUTH";
          accessToken: string;
          refreshToken: string;
        }
      | { type: "WATCHSEQ_BILLING_UPDATED" },
    callback: (response?: { ok?: boolean; error?: string }) => void,
  ) => void;
};

function getChromeRuntime() {
  return (
    globalThis as typeof globalThis & { chrome?: { runtime?: ChromeRuntime } }
  ).chrome?.runtime;
}

function getExtensionBillingSource() {
  try {
    return window.sessionStorage.getItem(EXTENSION_BILLING_SOURCE_KEY);
  } catch {
    return null;
  }
}

function setExtensionBillingSource(value: string | null) {
  try {
    if (value) window.sessionStorage.setItem(EXTENSION_BILLING_SOURCE_KEY, value);
    else window.sessionStorage.removeItem(EXTENSION_BILLING_SOURCE_KEY);
  } catch {
    // Storage can be unavailable in privacy-restricted browsing contexts.
  }
}

export function isExtensionAuthSource() {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("source") === "extension";
}

export function notifyExtensionIfPresent(
  accessToken: string | null,
  refreshToken: string | null,
) {
  const chromeRuntime = getChromeRuntime();
  const sourceParam =
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search).get("source");

  console.log("[WatchSeq auth handoff] Evaluating extension notification", {
    hasChromeRuntime: Boolean(chromeRuntime?.sendMessage),
    sourceParam,
    extensionId: EXTENSION_ID,
    hasAccessToken: Boolean(accessToken),
    hasRefreshToken: Boolean(refreshToken),
  });

  if (!chromeRuntime?.sendMessage) {
    console.warn("[WatchSeq auth handoff] Chrome runtime messaging is unavailable");
    return;
  }
  if (sourceParam !== "extension") {
    console.log("[WatchSeq auth handoff] Skipping non-extension auth flow");
    return;
  }
  if (!accessToken || !refreshToken) {
    console.error("[WatchSeq auth handoff] Cannot notify extension: auth response is missing tokens");
    return;
  }

  console.log("[WatchSeq auth handoff] Sending WATCHSEQ_AUTH", {
    extensionId: EXTENSION_ID,
  });
  chromeRuntime.sendMessage(
    EXTENSION_ID,
    { type: "WATCHSEQ_AUTH", accessToken, refreshToken },
    (response) => {
      const lastError = chromeRuntime.lastError;
      if (lastError) {
        console.error("[WatchSeq auth handoff] WATCHSEQ_AUTH delivery failed", {
          extensionId: EXTENSION_ID,
          error: lastError.message || String(lastError),
        });
        return;
      }
      if (!response?.ok) {
        console.error("[WatchSeq auth handoff] Extension rejected WATCHSEQ_AUTH", {
          extensionId: EXTENSION_ID,
          response,
        });
        return;
      }
      console.log("[WatchSeq auth handoff] WATCHSEQ_AUTH acknowledged", {
        extensionId: EXTENSION_ID,
      });
    },
  );
}

export function rememberExtensionBillingSource() {
  if (typeof window === "undefined") return;
  if (isExtensionAuthSource()) {
    setExtensionBillingSource("extension");
  } else {
    setExtensionBillingSource(null);
  }
}

export function notifyExtensionOfBillingUpdate() {
  if (typeof window === "undefined") return;
  const extensionSourced =
    isExtensionAuthSource() ||
    getExtensionBillingSource() === "extension";
  if (!extensionSourced) return;

  // Consume the marker before messaging so this success transition cannot
  // notify more than once, including under React development remounts.
  setExtensionBillingSource(null);

  const chromeRuntime = getChromeRuntime();
  if (!chromeRuntime?.sendMessage) return;
  chromeRuntime.sendMessage(
    EXTENSION_ID,
    { type: "WATCHSEQ_BILLING_UPDATED" },
    () => {
      void chromeRuntime.lastError;
    },
  );
}
