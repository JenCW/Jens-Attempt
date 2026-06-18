// Mock Next.js server primitives to avoid requiring Web Fetch APIs in tests
jest.mock("next/server", () => {
  const NextResponse = {
    json: (body: any, init?: any) => ({ body, init }),
  };
  return { NextResponse, NextRequest: class {} };
});

import { resolveClientId } from "../client-id"

describe("resolveClientId", () => {
  const ORIGINAL_ENV = process.env

  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV }
    delete process.env.CLIENT_ID
  })

  afterAll(() => {
    process.env = ORIGINAL_ENV
  })

  it("returns env CLIENT_ID when set", () => {
    process.env.CLIENT_ID = "custom-client"
    expect(resolveClientId()).toBe("custom-client")
  })

  it("falls back to enzo-mortgages when CLIENT_ID unset", () => {
    expect(resolveClientId()).toBe("enzo-mortgages")
  })

  it("trims whitespace around CLIENT_ID", () => {
    process.env.CLIENT_ID = "  enzo-mortgages  "
    expect(resolveClientId()).toBe("enzo-mortgages")
  })
})
