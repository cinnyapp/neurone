import type {
  OtherUserIdentity,
  OwnUserIdentity,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "../OutgoingRequests";
import { OwnIdentity, OthersIdentity } from "./Identity";

describe("identity verification", () => {
  const send = jest.fn();
  const outgoing = { send } as unknown as OutgoingRequests;
  const source = {
    masterKey: "master",
    selfSigningKey: "self",
    userSigningKey: "user",
    isVerified: () => false,
    wasPreviouslyVerified: () => true,
    verify: jest.fn(),
    withdrawVerification: jest.fn(),
  };
  const own = new OwnIdentity(outgoing, source as unknown as OwnUserIdentity);
  const other = new OthersIdentity(
    outgoing,
    source as unknown as OtherUserIdentity,
  );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("exposes the user signing key on the local identity", () => {
    expect(own.userSigningKey).toBe("user");
  });

  describe.each([
    { name: "own", identity: own },
    { name: "other", identity: other },
  ])("$name identity", ({ identity }) => {
    it("distinguishes current verification from previous verification", () => {
      expect(identity).toMatchObject({
        masterKey: "master",
        selfSigningKey: "self",
        verified: false,
        wasVerified: true,
      });
    });

    it("withdraws verification through the SDK", async () => {
      await identity.withdrawVerification();
      expect(source.withdrawVerification).toHaveBeenCalledTimes(1);
    });

    it("sends the signed request after verification", async () => {
      const request = { id: "verification" };
      const response = new Response();
      source.verify.mockResolvedValue(request);
      send.mockResolvedValue(response);
      const result = await identity.verify();
      expect(send).toHaveBeenCalledWith(request);
      expect(result).toBe(identity === own ? response : undefined);
    });

    it("does not send a request when verification fails", async () => {
      const error = new Error("Verification failed");
      source.verify.mockRejectedValue(error);
      await expect(identity.verify()).rejects.toBe(error);
      expect(send).not.toHaveBeenCalled();
    });
  });
});
