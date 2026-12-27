import {
  CollectStrategy,
  Device as RustDevice,
  EncryptionAlgorithm,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "../OutgoingRequests";
import { Device } from "./Device";
import type { RtcEncryptionKeyContent } from "../../../api/matrix/client/v1/rtc";

describe("Device", () => {
  const send = jest.fn();
  const source = {
    userId: { toString: () => "@alice:example.org" },
    deviceId: { toString: () => "DEVICE" },
    displayName: "Laptop",
    isDehydrated: true,
    isVerified: () => true,
    isCrossSigningTrusted: () => false,
    isLocallyTrusted: () => true,
    isCrossSignedByOwner: () => true,
    isBlacklisted: () => false,
    algorithms: [
      EncryptionAlgorithm.MegolmV1AesSha2,
      EncryptionAlgorithm.Unknown,
      EncryptionAlgorithm.OlmV1Curve25519AesSha2,
    ],
    verify: jest.fn(),
    encryptToDeviceEvent: jest.fn(),
  };
  const outgoing = { send } as unknown as OutgoingRequests;
  const device = new Device(outgoing, source as unknown as RustDevice);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("exposes the device identity and trust flags", () => {
    expect(device).toMatchObject({
      userId: "@alice:example.org",
      deviceId: "DEVICE",
      displayName: "Laptop",
      dehydrated: true,
      verified: true,
      crossSigningTrusted: false,
      locallyTrusted: true,
      crossSignedByOwner: true,
      blacklisted: false,
    });
  });

  it("omits unknown encryption algorithms", () => {
    expect(device.algorithms).toEqual([
      "m.megolm.v1.aes-sha2",
      "m.olm.v1.curve25519-aes-sha2",
    ]);
  });

  it("returns the Base64 keys when present", () => {
    const withKeys = new Device(outgoing, {
      curve25519Key: { toBase64: () => "encryption" },
      ed25519Key: { toBase64: () => "signing" },
    } as unknown as RustDevice);
    expect(withKeys.getEncryptionKey()).toBe("encryption");
    expect(withKeys.getSigningKey()).toBe("signing");
    expect(device.getEncryptionKey()).toBeUndefined();
    expect(device.getSigningKey()).toBeUndefined();
  });

  it("sends the verification request and returns its response", async () => {
    const request = { id: "verification" };
    const response = new Response();
    source.verify.mockResolvedValue(request);
    send.mockResolvedValue(response);
    await expect(device.verify()).resolves.toBe(response);
    expect(send).toHaveBeenCalledWith(request);
  });

  it("encrypts a MatrixRTC media key for a device", async () => {
    const content: RtcEncryptionKeyContent = {
      media_key: { index: 0, key: "dGVzdA" },
      member_id: "member-id",
      room_id: "!room:server.name",
    };
    source.encryptToDeviceEvent.mockResolvedValue("encrypted");
    await expect(
      device.encryptToDeviceEvent("m.rtc.encryption_key", content),
    ).resolves.toBe("encrypted");
    expect(source.encryptToDeviceEvent).toHaveBeenCalledWith(
      "m.rtc.encryption_key",
      content,
      null,
    );
  });

  it("encrypts to-device events with the requested sharing strategy", async () => {
    const content = { value: "data" };
    source.encryptToDeviceEvent.mockResolvedValue("encrypted");
    await expect(device.encryptToDeviceEvent("m.test", content)).resolves.toBe(
      "encrypted",
    );
    expect(source.encryptToDeviceEvent).toHaveBeenCalledWith(
      "m.test",
      content,
      null,
    );
    await device.encryptToDeviceEvent(
      "m.test",
      content,
      "only-trusted-devices",
    );
    const strategy = source.encryptToDeviceEvent.mock.calls[1][2];
    expect(strategy.eq(CollectStrategy.onlyTrustedDevices())).toBe(true);
  });
});
