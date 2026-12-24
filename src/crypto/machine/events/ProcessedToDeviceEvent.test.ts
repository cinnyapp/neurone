import {
  DecryptedToDeviceEvent,
  InvalidToDeviceEvent,
  PlainTextToDeviceEvent,
  ProcessedToDeviceEvent,
  ToDeviceUnableToDecryptReason,
  UTDToDeviceEvent,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import {
  processedToDeviceEventFromRust,
  ToDeviceDecrypted,
  ToDeviceInvalid,
  ToDevicePlainText,
  ToDeviceUTD,
} from "./ProcessedToDeviceEvent";

describe("processedToDeviceEventFromRust", () => {
  const event = { type: "m.dummy", sender: "@alice:example.org", content: {} };
  const rawEvent = { value: JSON.stringify(event) };

  it.each([
    { source: PlainTextToDeviceEvent, target: ToDevicePlainText },
    { source: InvalidToDeviceEvent, target: ToDeviceInvalid },
  ])("parses $source.name as $target.name", ({ source, target }) => {
    const raw = Object.create(source.prototype, { rawEvent });
    const result = processedToDeviceEventFromRust(raw);
    expect(result).toBeInstanceOf(target);
    expect(result.event).toEqual(event);
  });

  it.each(["DEVICE", undefined])(
    "reports decrypted sender details for device %p",
    (deviceId) => {
      const raw = Object.create(DecryptedToDeviceEvent.prototype, {
        rawEvent,
        encryptionInfo: {
          value: {
            sender: { toString: () => event.sender },
            senderDevice: deviceId,
            isSenderVerified: () => true,
            senderCurve25519Key: "sender-key",
          },
        },
      });
      const result = processedToDeviceEventFromRust(raw);
      expect(result).toBeInstanceOf(ToDeviceDecrypted);
      expect(result.event).toEqual(event);
      expect(result).toMatchObject({
        encryptionInfo: {
          sender: event.sender,
          deviceId,
          verified: true,
          curve25519Key: "sender-key",
        },
      });
    },
  );

  it.each([
    [ToDeviceUnableToDecryptReason.DecryptionFailure, "decryption-failure"],
    [
      ToDeviceUnableToDecryptReason.UnverifiedSenderDevice,
      "unverified-sender-device",
    ],
    [ToDeviceUnableToDecryptReason.NoOlmMachine, "no-olm-machine"],
    [
      ToDeviceUnableToDecryptReason.EncryptionIsDisabled,
      "encryption-is-disabled",
    ],
  ])("maps reason %i to %s", (reason, expected) => {
    const raw = Object.create(UTDToDeviceEvent.prototype, {
      rawEvent,
      utdInfo: { value: { reason } },
    });
    const result = processedToDeviceEventFromRust(raw);
    expect(result).toBeInstanceOf(ToDeviceUTD);
    expect(result.event).toEqual(event);
    expect(result).toMatchObject({ info: { reason: expected } });
  });

  it("rejects unknown event types", () => {
    expect(() =>
      processedToDeviceEventFromRust({} as ProcessedToDeviceEvent),
    ).toThrow("Unknown ProcessedToDeviceEvent type");
  });
});
