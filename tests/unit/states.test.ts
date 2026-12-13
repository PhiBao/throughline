import { afterEach, describe, expect, it, vi } from "vitest";
import { simulation } from "../../lib/security/flags";

const original = { ...process.env };

afterEach(() => {
  vi.unstubAllEnvs();
  process.env = { ...original };
});

describe("simulation flags", () => {
  it("is off by default", () => {
    delete process.env.SIM_MEKO_DOWN;
    expect(simulation("SIM_MEKO_DOWN")).toBe(false);
  });

  it("turns on in development when set to 1", () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("SIM_MEKO_DOWN", "1");
    expect(simulation("SIM_MEKO_DOWN")).toBe(true);
  });

  it("is always off in production, even when set", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SIM_MEKO_DOWN", "1");
    expect(simulation("SIM_MEKO_DOWN")).toBe(false);
  });
});
