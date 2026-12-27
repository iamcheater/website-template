import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, orNull, send } from "./client";

vi.mock("server-only", () => ({}));

const answer = (status: number, body?: unknown) =>
  vi.mocked(fetch).mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );

describe("client", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    vi.stubEnv("API_BASE_URL", "https://api.test");
    vi.stubEnv("INTERNAL_API_KEY", "key");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("unwraps the success body and identifies itself and the visitor", async () => {
    answer(201, { success: true, data: { id: 1 } });

    await expect(
      send("/contact-requests", {}, { locale: "ru", visitorIp: "1.2.3.4" }),
    ).resolves.toEqual({ id: 1 });

    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("https://api.test/contact-requests");
    expect(init?.headers).toMatchObject({
      "x-internal-key": "key",
      "x-language": "ru",
      "x-visitor-ip": "1.2.3.4",
    });
  });

  it("keeps the invalid fields of a rejected request", async () => {
    const errors = [{ field: "phone", message: "Wrong phone" }];
    answer(400, { success: false, message: "Validation failed", errors });

    await expect(send("/x", {}, { locale: "en" })).rejects.toMatchObject({
      status: 400,
      message: "Validation failed",
      fieldErrors: errors,
    });
  });

  it("reports an unreachable backend", async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError("fetch failed"));

    await expect(send("/x", {}, { locale: "en" })).rejects.toMatchObject({
      status: 0,
    });
  });

  it("hides a section whose content fails during a build", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PHASE", "phase-production-build");

    await expect(
      orNull(Promise.reject(new ApiError(500, "Broken"))),
    ).resolves.toBeNull();
  });

  it("fails the refresh of a published page, so its last version stays", async () => {
    vi.stubEnv("NODE_ENV", "production");

    await expect(
      orNull(Promise.reject(new ApiError(0, "Unreachable"))),
    ).rejects.toThrow("Unreachable");
    await expect(
      orNull(Promise.reject(new ApiError(404, "Missing"))),
    ).resolves.toBeNull();
  });
});
