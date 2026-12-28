export type AppMode = "connected" | "demo";

export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url && url.length > 0 ? url : null;
}

/**
 * Determines whether TAANA runs against an explicit connected PostgreSQL database
 * (Neon or standard Postgres) or the explicit local demonstration database (PGlite).
 *
 * CRITICAL: Never silently substitute demo data when DATABASE_URL is configured or
 * TAANA_MODE is explicitly set to "connected".
 */
export function getRuntimeMode(): AppMode {
  const explicit = process.env.TAANA_MODE?.trim().toLowerCase();
  const dbUrl = getDatabaseUrl();

  if (explicit === "connected") {
    if (!dbUrl) {
      throw new Error(
        "TAANA_MODE is set to 'connected' but DATABASE_URL is missing. Configure DATABASE_URL in your environment or set TAANA_MODE=demo."
      );
    }
    return "connected";
  }

  if (explicit === "demo") {
    return "demo";
  }

  return dbUrl ? "connected" : "demo";
}

export function isDemoMode(): boolean {
  return getRuntimeMode() === "demo";
}

export function getAppBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/$/, "");
  }
  return "http://localhost:3000";
}

export function getGeminiConfig(): {
  configured: boolean;
  apiKey: string | null;
  model: string | null;
  reason?: string;
} {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || null;
  const model = process.env.GEMINI_MODEL?.trim() || null;

  if (!apiKey && !model) {
    return {
      configured: false,
      apiKey: null,
      model: null,
      reason: "GEMINI_API_KEY and GEMINI_MODEL are not configured.",
    };
  }
  if (!apiKey) {
    return {
      configured: false,
      apiKey: null,
      model,
      reason: "GEMINI_API_KEY is missing on the server.",
    };
  }
  if (!model) {
    return {
      configured: false,
      apiKey,
      model: null,
      reason: "GEMINI_MODEL is not configured. Hardcoded model identifiers are intentionally disallowed.",
    };
  }
  return { configured: true, apiKey, model };
}

export function getAuthSecret(): Uint8Array {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return new TextEncoder().encode(envSecret);
  }
  if (process.env.NODE_ENV === "production" && getRuntimeMode() === "connected") {
    throw new Error("AUTH_SECRET (minimum 16 characters) must be configured in connected production mode.");
  }
  return new TextEncoder().encode("taana-local-demo-only-auth-secret-do-not-use-in-prod-2026");
}

export function getProvenanceHmacSecret(): string {
  const envSecret = process.env.PROVENANCE_HMAC_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (process.env.NODE_ENV === "production" && getRuntimeMode() === "connected") {
    throw new Error("PROVENANCE_HMAC_SECRET (minimum 16 characters) must be configured in connected production mode.");
  }
  return "taana-local-demo-only-hmac-secret-do-not-use-in-prod-2026";
}

export function getModeStatusSummary() {
  const mode = getRuntimeMode();
  const gemini = getGeminiConfig();
  return {
    mode,
    databaseConnected: mode === "connected",
    geminiConfigured: gemini.configured,
    geminiModel: gemini.model,
    paymentsMode: process.env.STRIPE_SECRET_KEY || process.env.RAZORPAY_KEY_ID ? "configured" : "simulated",
    storageMode: process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "local-demo",
  };
}
