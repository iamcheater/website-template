import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

const post = (secret: string | null, body: unknown) =>
  POST(
    new NextRequest("https://site.test/api/revalidate", {
      method: "POST",
      headers: secret ? { "x-revalidate-secret": secret } : {},
      body: JSON.stringify(body),
    }),
  );

describe("POST /api/revalidate", () => {
  beforeEach(() => vi.stubEnv("REVALIDATE_SECRET", "secret"));

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("refreshes the known tags", async () => {
    const response = await post("secret", {
      tags: ["example-content", "unknown"],
    });

    expect(response.status).toBe(200);
    expect(vi.mocked(revalidateTag).mock.calls).toEqual([
      ["example-content", "max"],
    ]);
  });

  it("rejects a wrong or missing secret", async () => {
    const body = { tags: ["example-content"] };

    expect((await post("wrong", body)).status).toBe(401);
    expect((await post(null, body)).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("rejects a request without known tags", async () => {
    expect((await post("secret", { tags: ["unknown"] })).status).toBe(400);
    expect((await post("secret", {})).status).toBe(400);
  });
});
