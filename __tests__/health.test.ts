/**
 * @jest-environment node
 */
import { GET } from "../src/app/api/health/route";

describe("Health API Route", () => {
  test("should return status ok", async () => {
    const response = await GET();
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json).toEqual({ status: "ok" });
  });
});

