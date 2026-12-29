import { NextResponse } from "next/server";

const LOCAL_ORIGIN = "http://localhost:3000";

const FORBIDDEN_BODY = {
  success: false,
  message: "Invalid form data.",
} as const;

function httpsOriginFromHost(host: string | undefined) {
  if (!host || host !== host.trim()) {
    return null;
  }

  if (
    host.includes("://") ||
    host.includes("/") ||
    host.includes("\\") ||
    host.includes("?") ||
    host.includes("#") ||
    host.includes("@") ||
    /\s/.test(host)
  ) {
    return null;
  }

  let url: URL;

  try {
    url = new URL(`https://${host}`);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash) {
    return null;
  }

  return url.origin;
}

function allowedOrigins() {
  const origins = new Set<string>();

  for (const host of [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ]) {
    const origin = httpsOriginFromHost(host);

    if (origin) {
      origins.add(origin);
    }
  }

  const vercelEnv = process.env.VERCEL_ENV;

  if (vercelEnv !== "production" && vercelEnv !== "preview") {
    origins.add(LOCAL_ORIGIN);
  }

  return origins;
}

function isAllowedOrigin(request: Request) {
  const header = request.headers.get("origin");

  if (header === null) {
    return false;
  }

  let url: URL;

  try {
    url = new URL(header);
  } catch {
    return false;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return false;
  }

  if (header !== url.origin) {
    return false;
  }

  return allowedOrigins().has(url.origin);
}

export function rejectUnallowedOrigin(request: Request) {
  if (isAllowedOrigin(request)) {
    return null;
  }

  return NextResponse.json(FORBIDDEN_BODY, { status: 403 });
}
