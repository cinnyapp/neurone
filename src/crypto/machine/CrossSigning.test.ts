import type { OlmMachine } from "@matrix-org/matrix-sdk-crypto-wasm";
import { CrossSigning } from "./CrossSigning";
import type { OutgoingRequests } from "./OutgoingRequests";

describe("CrossSigning", () => {
  const olmMachine = {
    crossSigningStatus: jest.fn(),
    exportCrossSigningKeys: jest.fn(),
    importCrossSigningKeys: jest.fn(),
    bootstrapCrossSigning: jest.fn(),
  };
  const outgoingRequests = { send: jest.fn() };
  const crossSigning = new CrossSigning(
    olmMachine as unknown as OlmMachine,
    outgoingRequests as unknown as OutgoingRequests,
  );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("reports which signing keys are available", async () => {
    olmMachine.crossSigningStatus.mockResolvedValue({
      hasMaster: true,
      hasSelfSigning: false,
      hasUserSigning: true,
    });

    await expect(crossSigning.getStatus()).resolves.toEqual({
      master: true,
      self: false,
      user: true,
    });
  });

  it("maps all three exported keys to their public names", async () => {
    olmMachine.exportCrossSigningKeys.mockResolvedValue({
      masterKey: "master-key",
      self_signing_key: "self-key",
      userSigningKey: "user-key",
    });

    await expect(crossSigning.exportKeys()).resolves.toEqual({
      master: "master-key",
      self: "self-key",
      user: "user-key",
    });
  });

  it("returns undefined fields when no keys are available", async () => {
    olmMachine.exportCrossSigningKeys.mockResolvedValue(undefined);

    await expect(crossSigning.exportKeys()).resolves.toStrictEqual({
      master: undefined,
      self: undefined,
      user: undefined,
    });
  });

  it.each(["user-key", undefined])(
    "imports keys with user key %p and returns the updated status",
    async (user) => {
      olmMachine.importCrossSigningKeys.mockResolvedValue({
        hasMaster: true,
        hasSelfSigning: true,
        hasUserSigning: user !== undefined,
      });

      const status = await crossSigning.importKeys({
        master: "master-key",
        self: "self-key",
        user,
      });

      expect(olmMachine.importCrossSigningKeys).toHaveBeenCalledWith(
        "master-key",
        "self-key",
        user,
      );
      expect(status).toEqual({
        master: true,
        self: true,
        user: user !== undefined,
      });
    },
  );

  describe("bootstrapCrossSigning", () => {
    const deviceKeys = { body: "device keys" };
    const signatures = { body: "signatures" };
    const requests = {
      uploadSigningKeysRequest: { body: "signing keys" },
      uploadSignaturesRequest: signatures,
    };

    it("uploads device keys, signing keys and signatures in order", async () => {
      olmMachine.bootstrapCrossSigning.mockResolvedValue({
        ...requests,
        uploadKeysRequest: deviceKeys,
      });
      const uploadSigningKeys = jest.fn(async () => {
        expect(outgoingRequests.send.mock.calls).toEqual([[deviceKeys]]);
      });

      await crossSigning.bootstrapCrossSigning(uploadSigningKeys);

      expect(olmMachine.bootstrapCrossSigning).toHaveBeenCalledWith(true);
      expect(uploadSigningKeys).toHaveBeenCalledWith("signing keys");
      expect(outgoingRequests.send.mock.calls).toEqual([
        [deviceKeys],
        [signatures],
      ]);
    });

    it("skips the device key upload when absent", async () => {
      olmMachine.bootstrapCrossSigning.mockResolvedValue(requests);
      const uploadSigningKeys = jest.fn();

      await crossSigning.bootstrapCrossSigning(uploadSigningKeys);

      expect(uploadSigningKeys).toHaveBeenCalledWith("signing keys");
      expect(outgoingRequests.send.mock.calls).toEqual([[signatures]]);
    });

    it("stops before sending signatures if the signing key upload fails", async () => {
      olmMachine.bootstrapCrossSigning.mockResolvedValue(requests);
      const error = new Error("Upload failed");
      const uploadSigningKeys = jest.fn().mockRejectedValue(error);

      await expect(
        crossSigning.bootstrapCrossSigning(uploadSigningKeys),
      ).rejects.toBe(error);
      expect(outgoingRequests.send).not.toHaveBeenCalled();
    });
  });
});
