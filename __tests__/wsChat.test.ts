import { makeChatRoomId } from "../src/services/wsChat";

describe("wsChat", () => {
  test("makeChatRoomId is stable and deterministic", () => {
    expect(makeChatRoomId("c1", "f1")).toBe("chat:c1:f1");
    expect(makeChatRoomId("client-123", "freelancer-999")).toBe(
      "chat:client-123:freelancer-999"
    );
  });
});

