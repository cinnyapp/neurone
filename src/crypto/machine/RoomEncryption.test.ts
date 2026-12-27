import {
  DecryptionErrorCode,
  EncryptionAlgorithm,
  MegolmDecryptionError as RustMegolmDecryptionError,
  OlmMachine,
  ShieldColor,
  ShieldStateCode,
  TrustRequirement,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import {
  decryptionErrorCodeFromRust,
  MegolmDecryptionError,
  RoomEncryption,
} from "./RoomEncryption";

describe("RoomEncryption", () => {
  const roomId = "!room:example.org";
  const encrypted = {
    event_id: "$event",
    sender: "@alice:example.org",
    type: "m.room.encrypted",
    content: { ciphertext: "encrypted" },
    origin_server_ts: 123,
  };
  const olmMachine = {
    encryptRoomEvent: jest.fn(),
    encryptStateEvent: jest.fn(),
    decryptRoomEvent: jest.fn(),
    getRoomEventEncryptionInfo: jest.fn(),
    invalidateGroupSession: jest.fn(),
    getRoomSettings: jest.fn(),
    setRoomSettings: jest.fn(),
  };
  const encryption = new RoomEncryption(olmMachine as unknown as OlmMachine);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("serializes message content and returns the encrypted event", async () => {
    const content = { msgtype: "m.text", body: "Hello" };
    olmMachine.encryptRoomEvent.mockResolvedValue("encrypted message");

    const result = await encryption.encryptMessageEvent(
      roomId,
      "m.room.message",
      content,
    );

    const [room, type, body] = olmMachine.encryptRoomEvent.mock.calls[0];
    expect(room.toString()).toBe(roomId);
    expect(type).toBe("m.room.message");
    expect(body).toBe(JSON.stringify(content));
    expect(result).toBe("encrypted message");
  });

  it("passes the state key along with the serialized state event", async () => {
    const content = { membership: "join" };
    olmMachine.encryptStateEvent.mockResolvedValue("encrypted state");

    const result = await encryption.encryptStateEvent(
      roomId,
      "m.room.member",
      encrypted.sender,
      content,
    );

    const [room, type, key, body] = olmMachine.encryptStateEvent.mock.calls[0];
    expect(room.toString()).toBe(roomId);
    expect(type).toBe("m.room.member");
    expect(key).toBe(encrypted.sender);
    expect(body).toBe(JSON.stringify(content));
    expect(result).toBe("encrypted state");
  });

  it("returns the parsed event after decryption", async () => {
    const event = {
      ...encrypted,
      type: "m.room.message",
      content: { msgtype: "m.text", body: "Hello" },
      sticky: { duration_ms: 600000 },
      unsigned: { sticky_duration_remaining_ms: 300000 },
    };
    olmMachine.decryptRoomEvent.mockResolvedValue({
      event: JSON.stringify(event),
    });

    const result = await encryption.decryptEvent(roomId, encrypted);

    const [body, room, settings] = olmMachine.decryptRoomEvent.mock.calls[0];
    expect(body).toBe(JSON.stringify(encrypted));
    expect(room.toString()).toBe(roomId);
    expect(settings.sender_device_trust_requirement).toBe(
      TrustRequirement.Untrusted,
    );
    expect(result).toEqual([undefined, event]);
    expect(result[1]?.sticky?.duration_ms).toBe(600000);
    expect(result[1]?.unsigned?.sticky_duration_remaining_ms).toBe(300000);
  });

  it("returns a Megolm error instead of a decrypted event", async () => {
    const cause =
      RustMegolmDecryptionError.unable_to_decrypt("Decryption failed");
    olmMachine.decryptRoomEvent.mockRejectedValue(cause);

    const [error, event] = await encryption.decryptEvent(roomId, encrypted);

    expect(event).toBeUndefined();
    expect(error).toBeInstanceOf(MegolmDecryptionError);
    expect(error?.code).toBe("unable-to-decrypt");
    expect(error?.description).toBe("Decryption failed");
    expect(error?.withheldCode).toBeUndefined();
    expect(error?.withheldDescription).toBeUndefined();
    cause.free();
  });

  it("propagates unexpected decryption errors", async () => {
    const error = new Error("Session unavailable");
    olmMachine.decryptRoomEvent.mockRejectedValue(error);

    await expect(encryption.decryptEvent(roomId, encrypted)).rejects.toBe(
      error,
    );
  });

  it("returns sender and shield information for the requested event", async () => {
    olmMachine.getRoomEventEncryptionInfo.mockResolvedValue({
      sender: encrypted.sender,
      senderDevice: "DEVICE",
      shieldState: () => ({
        code: ShieldStateCode.UnknownDevice,
        color: ShieldColor.Red,
        message: "Unknown device",
      }),
    });

    const info = await encryption.getEventEncryptionInfo(roomId, encrypted);

    const [body, room] = olmMachine.getRoomEventEncryptionInfo.mock.calls[0];
    expect(body).toBe(JSON.stringify(encrypted));
    expect(room.toString()).toBe(roomId);
    expect(info).toMatchObject({
      sender: encrypted.sender,
      deviceId: "DEVICE",
      shield: {
        code: "unknown-device",
        color: "red",
        message: "Unknown device",
      },
    });
  });

  it("invalidates the session for the requested room", async () => {
    await encryption.removeSession(roomId);

    const [room] = olmMachine.invalidateGroupSession.mock.calls[0];
    expect(room.toString()).toBe(roomId);
  });

  it("returns undefined when the room has no settings", async () => {
    olmMachine.getRoomSettings.mockResolvedValue(undefined);

    await expect(encryption.getSettings(roomId)).resolves.toBeUndefined();
  });

  it("preserves room settings when writing and reading them", async () => {
    const settings = {
      algorithm: "m.megolm.v1.aes-sha2",
      encryptStateEvents: true,
      onlyAllowTrustedDevices: false,
      sessionRotationPeriodMessages: 50,
      sessionRotationPeriodMs: 60000,
    } as const;

    await encryption.setSettings(roomId, settings);

    const [room, stored] = olmMachine.setRoomSettings.mock.calls[0];
    expect(room.toString()).toBe(roomId);
    expect(stored.algorithm).toBe(EncryptionAlgorithm.MegolmV1AesSha2);
    olmMachine.getRoomSettings.mockResolvedValue(stored);
    await expect(encryption.getSettings(roomId)).resolves.toEqual(settings);
    expect(olmMachine.getRoomSettings.mock.calls[0][0].toString()).toBe(roomId);
    stored.free();
  });
});

describe("decryptionErrorCodeFromRust", () => {
  it.each([
    [DecryptionErrorCode.MissingRoomKey, "missing-room-key"],
    [DecryptionErrorCode.UnknownMessageIndex, "unknown-message-index"],
    [DecryptionErrorCode.MismatchedIdentityKeys, "mismatched-identity-keys"],
    [DecryptionErrorCode.UnknownSenderDevice, "unknown-sender-device"],
    [DecryptionErrorCode.UnsignedSenderDevice, "unsigned-sender-device"],
    [
      DecryptionErrorCode.SenderIdentityVerificationViolation,
      "sender-identity-verification-violation",
    ],
    [DecryptionErrorCode.UnableToDecrypt, "unable-to-decrypt"],
    [DecryptionErrorCode.MismatchedSender, "mismatched-sender"],
  ])("maps %i to %s", (code, expected) => {
    expect(decryptionErrorCodeFromRust(code)).toBe(expected);
  });

  it("rejects unknown error codes", () => {
    expect(() =>
      decryptionErrorCodeFromRust(-1 as DecryptionErrorCode),
    ).toThrow("Unknown decryption error code: -1");
  });
});
