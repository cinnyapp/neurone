import { OlmMachine } from "@matrix-org/matrix-sdk-crypto-wasm";
import { MatrixRequestRetrier } from "../../utils";
import { Machine, OutgoingRequestSender } from "./index";

describe("Machine", () => {
  const userId = "@alice:example.org";
  const source = {
    userId,
    deviceCreationTimeMs: 123,
    roomKeyRequestsEnabled: true,
    close: jest.fn(),
    sign: jest.fn(),
    identityKeys: {
      curve25519: { toBase64: () => "encryption" },
      ed25519: { toBase64: () => "signing" },
    },
    registerDevicesUpdatedCallback: jest.fn(),
    registerReceiveSecretCallback: jest.fn(),
    registerRoomKeyUpdatedCallback: jest.fn(),
    registerRoomKeysWithheldCallback: jest.fn(),
    registerUserIdentityUpdatedCallback: jest.fn(),
  };
  const olmMachine = source as unknown as OlmMachine;
  const machine = new Machine(
    olmMachine,
    new OutgoingRequestSender(jest.fn(), new AbortController().signal),
    new MatrixRequestRetrier(jest.fn()),
  );

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it("opens the requested store with key requests disabled and exposes a close function", async () => {
    const initialize = jest
      .spyOn(OlmMachine, "initialize")
      .mockResolvedValue(olmMachine);
    const result = await Machine.init(userId, "DEVICE", "store");
    expect(initialize.mock.calls[0].map(String)).toEqual([
      userId,
      "DEVICE",
      "store",
    ]);
    expect(result.olmMachine).toBe(olmMachine);
    expect(machine.roomKeys.roomKeyRequestsEnabled).toBe(false);
    result.closeMachine();
    expect(source.close).toHaveBeenCalledTimes(1);
  });

  it("reads the device creation time and public keys", () => {
    expect(machine.creationTs).toBe(123);
    expect(machine.getEncryptionKey()).toBe("encryption");
    expect(machine.getSigningKey()).toBe("signing");
  });

  it("signs canonical JSON and preserves previous signatures and unsigned data", async () => {
    const other = "@bob:example.org";
    const unsigned = { age: 5 };
    const object = {
      z: 2,
      a: 1,
      unsigned,
      signatures: { [userId]: { old: "one" }, [other]: { other: "two" } },
    };
    source.sign.mockResolvedValue({
      asJSON: () => JSON.stringify({ [userId]: { new: "three" } }),
    });
    await machine.sign(object);
    expect(source.sign).toHaveBeenCalledWith(JSON.stringify({ a: 1, z: 2 }));
    expect(object.unsigned).toBe(unsigned);
    expect(object.signatures).toEqual({
      [userId]: { old: "one", new: "three" },
      [other]: { other: "two" },
    });
  });

  it("creates the signature map for an unsigned object", async () => {
    const object = { value: "test" };
    const signatures = { [userId]: { device: "signature" } };
    source.sign.mockResolvedValue({ asJSON: () => JSON.stringify(signatures) });
    await machine.sign(object);
    expect(object).toStrictEqual({ value: "test", signatures });
  });

  it("keeps local signatures when the SDK returns no new ones", async () => {
    const signatures = { [userId]: { device: "existing" } };
    const object = { signatures };
    source.sign.mockResolvedValue({ asJSON: () => "{}" });
    await machine.sign(object);
    expect(object.signatures).toEqual(signatures);
  });

  it("propagates errors from the signer", async () => {
    const error = new Error("Signing failed");
    source.sign.mockRejectedValue(error);
    await expect(machine.sign({ value: "test" })).rejects.toBe(error);
  });
});
