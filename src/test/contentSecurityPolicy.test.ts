import { describe, expect, it } from "vitest"
import { contentSecurityPolicy } from "../common/helpers/contentSecurityPolicy"

describe("contentSecurityPolicy", () => {
  it("allows Next bootstrapping, Three.js workers, and Web3Forms in production", () => {
    const csp = contentSecurityPolicy(false)
    expect(csp).toContain(
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'"
    )
    expect(csp).not.toContain("'unsafe-eval'")
    expect(csp).toContain("connect-src 'self' https://api.web3forms.com")
    expect(csp).not.toContain("ws:")
    expect(csp).toContain("worker-src 'self' blob:")
    expect(csp).not.toContain("frame-ancestors")
  })

  it("loosens eval and websocket rules for next dev", () => {
    const csp = contentSecurityPolicy(true)
    expect(csp).toContain("'unsafe-eval'")
    expect(csp).toContain("ws:")
  })
})
