// HTTP Security Response Headers Cheat Sheet

import { building } from "$app/environment";
import { env } from "$env/dynamic/private";
import type { SecurityHeader } from "./types";

export const CURRENT_URL =
  !building && env.VERCEL_ENV
    ? ((env.VERCEL_ENV === "production"
        ? env.VERCEL_PROJECT_PRODUCTION_URL
        : env.VERCEL_BRANCH_URL) ?? "http://localhost:5173/")
    : "http://localhost:5173/";

// https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
const OwaspRecommended: SecurityHeader[] = [
  ...new Set([
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#x-frame-options
    { name: "X-Frame-Options", value: "DENY" },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#x-xss-protection
    { name: "X-XSS-Protection", value: "1; mode=block" },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#x-content-type-options
    { name: "X-Content-Type-Options", value: "nosniff" },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#referrer-policy
    { name: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#content-type
    { name: "Content-Type", value: "text/html; charset=UTF-8" },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#strict-transport-security-hsts
    { name: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#expect-ct
    { name: "Expect-CT", value: null },
    // TODO https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#content-security-policy-csp
    // { name: "Content-Security-Policy", value: `default-src 'self' ${CURRENT_URL}; frame-ancestors 'none'; script-src 'self' ${CURRENT_URL}` },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#access-control-allow-origin
    { name: "Access-Control-Allow-Origin", value: CURRENT_URL },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#cross-origin-opener-policy-coop
    { name: "Cross-Origin-Opener-Policy", value: "same-origin" },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#cross-origin-embedder-policy-coep
    { name: "Cross-Origin-Embedder-Policy", value: "require-corp" },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#cross-origin-resource-policy-corp
    { name: "Cross-Origin-Resource-Policy", value: "same-site" },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#permissions-policy-formerly-feature-policy
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#floc-federated-learning-of-cohorts
    {
      name: "Permissions-Policy",
      value: "geolocation=(), camera=(), microphone=(), interest-cohort=()"
    },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#server
    { name: "Server", value: null },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#x-powered-by
    { name: "X-Powered-By", value: null },
    // https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#public-key-pins-hpkp
    { name: "Public-Key-Pins", value: null }
  ])
];

const SvelteKitSpecific: SecurityHeader[] = [
  // https://github.com/sveltejs/kit/discussions/9405
  { name: "X-Sveltekit-Page", value: null }
];

const VercelSpecific: SecurityHeader[] = [
  // MDN ref: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Embedder-Policy
  // Allow Comments workflow collaboration in preview and development environments
  {
    name: "Cross-Origin-Embedder-Policy",
    value:
      !building && (env.VERCEL_ENV === "preview" || env.VERCEL_ENV === "development")
        ? "unsafe-none"
        : "require-corp"
  }
];

export const securityHeaders = [...SvelteKitSpecific, ...OwaspRecommended, ...VercelSpecific];
