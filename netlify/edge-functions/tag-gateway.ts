// netlify/edge-functions/tag-gateway.ts
// Google tag gateway (manual setup) for the Texas container GTM-KDZDD2N7, copied from the
// Nashville repo's tag-gateway.ts (2026-10-12). Routes /metrics/* on thedriplabtx.com to
// gtm-kdzdd2n7.fps.goog. Forwards method, cookies, query and body; adds the visitor's country
// and region only (no lat/long or city on this site); no caching.
// A 404 for a GA4 loader path through /metrics/ is Google's own answer, not a proxy fault:
// see Nashville's !!-GA4-404-IS-BENIGN-DO-NOT-RECHASE.md before chasing one.

import type { Config, Context } from "@netlify/edge-functions";

const FPS_ORIGIN = "https://gtm-kdzdd2n7.fps.goog"; // GTM-KDZDD2N7, lowercased, per gateway spec

const STRIP_REQUEST_HEADERS = new Set([
  "host",
  "content-length",
  "connection",
  "transfer-encoding",
  "keep-alive",
  "upgrade",
]);

export default async (request: Request, context: Context) => {
  const inUrl = new URL(request.url);
  const upstreamUrl = new URL(inUrl.pathname + inUrl.search, FPS_ORIGIN);

  const headers = new Headers();
  for (const [key, value] of request.headers) {
    const k = key.toLowerCase();
    if (STRIP_REQUEST_HEADERS.has(k)) continue;
    if (k.startsWith("x-nf-")) continue;
    headers.set(key, value);
  }

  const geo = context.geo ?? {};
  const country = geo.country?.code; // "US"
  const region = geo.subdivision?.code; // "TX"
  if (country && region) headers.set("X-Forwarded-CountryRegion", `${country}-${region}`);
  if (country) headers.set("X-Forwarded-Country", country);
  if (region) headers.set("X-Forwarded-Region", region);

  const hasBody = !(request.method === "GET" || request.method === "HEAD");
  const init: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers,
    redirect: "manual",
  };
  if (hasBody) {
    init.body = request.body;
    init.duplex = "half";
  }

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl.toString(), init);
  } catch (_err) {
    return new Response("", { status: 502 });
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: upstream.headers,
  });
};

export const config: Config = {
  path: "/metrics/*",
  // No `cache` field, so responses are never cached (a gateway requirement).
};
