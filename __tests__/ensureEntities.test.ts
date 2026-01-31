import { ensureConversationEntities } from "../src/services/ensureEntities";
import {
  insertUser,
  selectFreelancerProfileById,
  selectUserById,
  upsertFreelancerProfile,
} from "../src/database/sqlconstants";

function makeDb() {
  return {
    getFirstAsync: jest.fn(),
    runAsync: jest.fn(),
  } as unknown as {
    getFirstAsync: jest.Mock;
    runAsync: jest.Mock;
  };
}

describe("ensureConversationEntities", () => {
  test("creates missing shadow rows needed for FK constraints", async () => {
    const db = makeDb();

    // client user missing, freelancer profile missing, freelancer user missing
    db.getFirstAsync.mockImplementation(async (query: string) => {
      if (query === selectUserById) return null;
      if (query === selectFreelancerProfileById) return null;
      return null;
    });

    await ensureConversationEntities(db as any, {
      client: { id: "client-1", full_name: "Client One" },
      freelancer: { id: "freelancer-1", display_name: "Freelancer One" },
    });

    // 1) client user
    expect(db.runAsync).toHaveBeenCalledWith(
      insertUser,
      expect.arrayContaining(["client-1", "client", "Client One"])
    );

    // 2) freelancer profile
    expect(db.runAsync).toHaveBeenCalledWith(
      upsertFreelancerProfile,
      expect.arrayContaining(["freelancer-1", "Freelancer One"])
    );

    // 3) freelancer user (for notifications FK)
    const insertCalls = db.runAsync.mock.calls.filter((c) => c[0] === insertUser);
    expect(insertCalls).toHaveLength(2);
    const freelancerInsertArgs = insertCalls[1][1] as unknown[];
    expect(freelancerInsertArgs[0]).toBe("freelancer-1");
    expect(freelancerInsertArgs[1]).toBe("freelancer");
    // email must be present for UNIQUE/NOT NULL constraints
    expect(String(freelancerInsertArgs[3])).toContain("@freelancedesk.local");
  });

  test("does nothing when rows already exist", async () => {
    const db = makeDb();

    db.getFirstAsync.mockImplementation(async (query: string, params: unknown[]) => {
      if (query === selectUserById) return { id: String(params[0]) };
      if (query === selectFreelancerProfileById) return { id: String(params[0]) };
      return null;
    });

    await ensureConversationEntities(db as any, {
      client: { id: "client-1", full_name: "Client One" },
      freelancer: { id: "freelancer-1", display_name: "Freelancer One" },
    });

    expect(db.runAsync).not.toHaveBeenCalled();
  });
});

