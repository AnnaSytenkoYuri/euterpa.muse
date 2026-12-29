import { NextResponse } from "next/server";

const IP_LIMIT = 5;
const IP_WINDOW_MS = 10 * 60 * 1000;
const ROUTE_LIMIT = 30;
const ROUTE_WINDOW_MS = 60 * 60 * 1000;
const MAX_IP_KEYS = 5000;

const VERCEL_CLIENT_IP_HEADER = "x-vercel-forwarded-for";

const TOO_MANY_REQUESTS = {
  success: false,
  message: "Too many requests. Please try again later.",
} as const;

type RateLimitResult = { ok: true } | { ok: false; response: NextResponse };

type RouteBucket = {
  hitsByIp: Map<string, number[]>;
  routeHits: number[];
};

// One map per server process. Other instances do not see these counters,
// and a cold start clears them. This is not a project-wide limit.
const routes = new Map<string, RouteBucket>();

function tooManyRequests(): RateLimitResult {
  return {
    ok: false,
    response: NextResponse.json(TOO_MANY_REQUESTS, { status: 429 }),
  };
}

function getRouteBucket(routeId: string) {
  const existing = routes.get(routeId);

  if (existing) {
    return existing;
  }

  const created: RouteBucket = {
    hitsByIp: new Map(),
    routeHits: [],
  };

  routes.set(routeId, created);
  return created;
}

function prune(bucket: RouteBucket, now: number) {
  const freshRouteHits: number[] = [];

  for (const timestamp of bucket.routeHits) {
    if (now - timestamp < ROUTE_WINDOW_MS) {
      freshRouteHits.push(timestamp);
    }
  }

  bucket.routeHits = freshRouteHits;

  for (const [ip, timestamps] of bucket.hitsByIp) {
    const fresh: number[] = [];

    for (const timestamp of timestamps) {
      if (now - timestamp < IP_WINDOW_MS) {
        fresh.push(timestamp);
      }
    }

    if (fresh.length === 0) {
      bucket.hitsByIp.delete(ip);
    } else {
      bucket.hitsByIp.set(ip, fresh);
    }
  }
}

function isIpv4(value: string) {
  const parts = value.split(".");

  if (parts.length !== 4) {
    return false;
  }

  return parts.every((part) => {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) {
      return false;
    }

    return Number(part) <= 255;
  });
}

function ipv6GroupCount(segment: string, allowTrailingIpv4: boolean) {
  if (segment === "") {
    return 0;
  }

  const pieces = segment.split(":");
  let count = 0;

  for (let index = 0; index < pieces.length; index += 1) {
    const piece = pieces[index];

    if (piece === undefined) {
      return null;
    }

    const isLast = index === pieces.length - 1;

    if (allowTrailingIpv4 && isLast && piece.includes(".")) {
      if (!isIpv4(piece)) {
        return null;
      }

      count += 2;
      continue;
    }

    if (!/^[0-9a-f]{1,4}$/.test(piece)) {
      return null;
    }

    count += 1;
  }

  return count;
}

function isIpv6(value: string) {
  if (value.length > 45 || !value.includes(":") || value.includes(":::")) {
    return false;
  }

  const halves = value.split("::");

  if (halves.length > 2) {
    return false;
  }

  const leftSegment = halves[0] ?? "";
  const rightSegment = halves[1] ?? "";

  if (halves.length === 1) {
    return ipv6GroupCount(leftSegment, true) === 8;
  }

  const left = ipv6GroupCount(leftSegment, false);
  const right = ipv6GroupCount(rightSegment, true);

  if (left === null || right === null) {
    return false;
  }

  return left + right < 8;
}

function singleClientIp(header: string) {
  if (header.length === 0 || header !== header.trim()) {
    return null;
  }

  const normalized = header.toLowerCase();

  if (/\s/.test(normalized) || normalized.includes(",")) {
    return null;
  }

  if (!isIpv4(normalized) && !isIpv6(normalized)) {
    return null;
  }

  return normalized;
}

function clientKey(request: Request) {
  const header = request.headers.get(VERCEL_CLIENT_IP_HEADER);

  if (header !== null) {
    const ip = singleClientIp(header);

    if (ip !== null) {
      return ip;
    }
  }

  // Vercel sets VERCEL=1. A missing or malformed platform IP must not fall
  // back to a client-supplied forwarding header.
  return process.env.VERCEL === "1" ? "unverified" : "local";
}

export function enforceRateLimit(
  request: Request,
  routeId: string,
): RateLimitResult {
  const now = Date.now();
  const bucket = getRouteBucket(routeId);

  prune(bucket, now);

  const key = clientKey(request);
  const timestamps = bucket.hitsByIp.get(key);

  if (!timestamps && bucket.hitsByIp.size >= MAX_IP_KEYS) {
    return tooManyRequests();
  }

  if (
    (timestamps && timestamps.length >= IP_LIMIT) ||
    bucket.routeHits.length >= ROUTE_LIMIT
  ) {
    return tooManyRequests();
  }

  const nextTimestamps = timestamps ? timestamps : [];

  nextTimestamps.push(now);
  bucket.hitsByIp.set(key, nextTimestamps);
  bucket.routeHits.push(now);

  return { ok: true };
}
