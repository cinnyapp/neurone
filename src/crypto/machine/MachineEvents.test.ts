import {
  EncryptionAlgorithm,
  OlmMachine,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import { MachineEvents } from "./MachineEvents";

describe("MachineEvents", () => {
  const olmMachine = {
    registerDevicesUpdatedCallback: jest.fn(),
    registerReceiveSecretCallback: jest.fn(),
    registerRoomKeyUpdatedCallback: jest.fn(),
    registerRoomKeysWithheldCallback: jest.fn(),
    registerUserIdentityUpdatedCallback: jest.fn(),
  };
  let events: MachineEvents;

  beforeEach(() => {
    jest.clearAllMocks();
    events = new MachineEvents(olmMachine as unknown as OlmMachine);
  });

  it("publishes the user IDs whose devices changed", async () => {
    const listener = jest.fn();
    events.onDevicesUpdated.subscribe(listener);
    const callback = olmMachine.registerDevicesUpdatedCallback.mock.calls[0][0];
    const users = ["@alice:example.org", "@bob:example.org"];

    await callback(users);

    expect(listener).toHaveBeenCalledWith(users);
  });

  it("publishes the received secret name and value together", async () => {
    const listener = jest.fn();
    events.onReceiveSecret.subscribe(listener);
    const callback = olmMachine.registerReceiveSecretCallback.mock.calls[0][0];

    await callback("m.megolm_backup.v1", "secret");

    expect(listener).toHaveBeenCalledWith({
      name: "m.megolm_backup.v1",
      value: "secret",
    });
  });

  it("publishes room key updates only for known algorithms", async () => {
    const listener = jest.fn();
    events.onRoomKeysUpdated.subscribe(listener);
    const callback = olmMachine.registerRoomKeyUpdatedCallback.mock.calls[0][0];

    await callback([
      { algorithm: EncryptionAlgorithm.Unknown },
      {
        algorithm: EncryptionAlgorithm.MegolmV1AesSha2,
        roomId: { toString: () => "!room:example.org" },
        senderKey: { toBase64: () => "senderKey" },
        sessionId: "session",
      },
    ]);

    expect(listener).toHaveBeenCalledWith([
      {
        algorithm: "m.megolm.v1.aes-sha2",
        roomId: "!room:example.org",
        senderKey: "senderKey",
        sessionId: "session",
      },
    ]);
  });

  it("publishes withheld keys only for known algorithms", async () => {
    const listener = jest.fn();
    events.onRoomKeysWithheld.subscribe(listener);
    const callback =
      olmMachine.registerRoomKeysWithheldCallback.mock.calls[0][0];

    await callback([
      {
        algorithm: EncryptionAlgorithm.MegolmV1AesSha2,
        roomId: { toString: () => "!room:example.org" },
        sender: { toString: () => "@alice:example.org" },
        sessionId: "session",
        withheldCode: "m.unverified",
      },
      { algorithm: EncryptionAlgorithm.Unknown },
    ]);

    expect(listener).toHaveBeenCalledWith([
      {
        algorithm: "m.megolm.v1.aes-sha2",
        roomId: "!room:example.org",
        sender: "@alice:example.org",
        sessionId: "session",
        withheldCode: "m.unverified",
      },
    ]);
  });

  it("publishes the updated identity's user ID as a string", async () => {
    const listener = jest.fn();
    events.onUserIdentityUpdated.subscribe(listener);
    const callback =
      olmMachine.registerUserIdentityUpdatedCallback.mock.calls[0][0];

    await callback({ toString: () => "@alice:example.org" });

    expect(listener).toHaveBeenCalledWith("@alice:example.org");
  });
});
