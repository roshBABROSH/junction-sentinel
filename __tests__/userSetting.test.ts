/**
 * @jest-environment node
 */
import { GET, PATCH } from "../src/app/api/userSetting/route";
import { MongoClient } from "mongodb";

// Mock auth0 module that is re-exported from app/lib/auth0 to avoid importing ESM Auth0 directly
jest.mock("../src/app/lib/auth0", () => ({
  auth0: {
    getSession: jest.fn(),
  },
}));

// Now import the mocked auth0 after jest.mock call
import { auth0 } from "../src/app/lib/auth0";

jest.mock("mongodb");

// Increase timeout a bit for async DB mocks
jest.setTimeout(10000);

describe("UserSetting API Route", () => {
  const userId = "auth0|test-user";

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock Auth0 session
    (auth0.getSession as jest.Mock).mockResolvedValue({
      user: { sub: userId },
    });

    // Mock MongoDB client and collection
    const mockCollection = {
      findOne: jest.fn().mockResolvedValue(null),
      updateOne: jest.fn().mockResolvedValue({
        modifiedCount: 1,
        upsertedCount: 0,
      }),
    };

    const mockDb = {
      collection: jest.fn(() => mockCollection),
    };

    const mockClient = {
      connect: jest.fn().mockResolvedValue(undefined),
      db: jest.fn(() => mockDb),
      close: jest.fn().mockResolvedValue(undefined),
    };

    (MongoClient as unknown as jest.Mock).mockImplementation(() => mockClient);
  });

  test("GET should return default settings when none exist", async () => {
    const response = await GET();
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.settings).toBeDefined();
    expect(json.settings.userId).toBe(userId);
    expect(Array.isArray(json.settings.highRiskPII)).toBe(true);
  });

  test("PATCH should update settings successfully", async () => {
    const body = {
      highRiskPII: ["pilot_name"],
      allowedFields: ["droneId", "status"],
      isAllowedQueries: ["drone status"],
    };

    const request = {
      json: async () => body,
    } as unknown as Request;

    const response = await PATCH(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.message).toBe("Settings updated successfully");
  });
});
