/**
 * CSP for the static export. GitHub Pages cannot send custom headers, so this
 * is applied as a <meta> tag. `frame-ancestors` is omitted on purpose: meta CSP
 * ignores it, and AlgoLens is meant to be embeddable with `?embed=1`.
 */
export function contentSecurityPolicy(isDev: boolean): string {
  const scriptSrc = isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'"
    : "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'"
  const connectSrc = isDev
    ? "connect-src 'self' https://api.web3forms.com ws: wss:"
    : "connect-src 'self' https://api.web3forms.com"

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    connectSrc,
    "worker-src 'self' blob:",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://api.web3forms.com",
    "frame-src 'self'",
  ].join("; ")
}
