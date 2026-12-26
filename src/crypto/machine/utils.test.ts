import {
  CollectStrategy,
  EncryptionAlgorithm,
  EncryptionInfo,
  HistoryVisibility,
  ShieldColor,
  ShieldStateCode,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import {
  deviceCollectStrategyToRust,
  encryptionAlgorithmFromRust,
  encryptionAlgorithmToRust,
  encryptionSettingsToRust,
  encryptionShieldCodeFromRust,
  encryptionShieldColorFromRust,
  eventEncryptionInfoFromRust,
  historyVisibilityToRust,
  roomEncryptionSettingsFromRust,
  roomEncryptionSettingsToRust,
} from "./utils";

it.each([
  [EncryptionAlgorithm.MegolmV1AesSha2, "m.megolm.v1.aes-sha2"],
  [EncryptionAlgorithm.OlmV1Curve25519AesSha2, "m.olm.v1.curve25519-aes-sha2"],
  [EncryptionAlgorithm.Unknown, undefined],
] as const)("converts algorithm %i to %s and back", (algorithm, name) => {
  expect(encryptionAlgorithmFromRust(algorithm)).toBe(name);
  expect(encryptionAlgorithmToRust(name)).toBe(algorithm);
});

it("preserves room settings across SDK conversion", () => {
  const settings = {
    algorithm: "m.megolm.v1.aes-sha2",
    encryptStateEvents: false,
    onlyAllowTrustedDevices: true,
    sessionRotationPeriodMessages: 25,
    sessionRotationPeriodMs: 30000,
  } as const;
  const converted = roomEncryptionSettingsToRust(settings);
  expect(roomEncryptionSettingsFromRust(converted)).toEqual(settings);
  converted.free();
});

it.each([
  [ShieldColor.Red, "red"],
  [ShieldColor.Grey, "grey"],
  [ShieldColor.None, "none"],
])("maps shield color %i to %s", (color, expected) => {
  expect(encryptionShieldColorFromRust(color)).toBe(expected);
});

it.each([
  [ShieldStateCode.AuthenticityNotGuaranteed, "authenticity-not-guaranteed"],
  [ShieldStateCode.UnknownDevice, "unknown-device"],
  [ShieldStateCode.UnsignedDevice, "unsigned-device"],
  [ShieldStateCode.UnverifiedIdentity, "unverified-identity"],
  [ShieldStateCode.VerificationViolation, "verification-violation"],
  [ShieldStateCode.MismatchedSender, "mismatched-sender"],
  [undefined, undefined],
] as const)("maps shield code %s to %s", (code, expected) => {
  expect(encryptionShieldCodeFromRust(code)).toBe(expected);
});

it("includes sender, forwarder and shield details", () => {
  const info = {
    sender: "@alice:example.org",
    senderDevice: "A",
    senderClaimedEd25519Key: "key",
    forwarder: "@bob:example.org",
    forwarderDevice: "B",
    shieldState: jest.fn().mockReturnValue({
      color: ShieldColor.Grey,
      code: ShieldStateCode.UnknownDevice,
      message: "Unknown",
    }),
  };
  expect(
    eventEncryptionInfoFromRust(info as unknown as EncryptionInfo),
  ).toEqual({
    sender: info.sender,
    deviceId: "A",
    claimedEd25519Key: "key",
    forwarder: info.forwarder,
    forwardDeviceId: "B",
    shield: { color: "grey", code: "unknown-device", message: "Unknown" },
  });
  expect(info.shieldState).toHaveBeenCalledWith(false);
});

it.each([
  ["invited", HistoryVisibility.Invited],
  ["joined", HistoryVisibility.Joined],
  ["shared", HistoryVisibility.Shared],
  ["world_readable", HistoryVisibility.WorldReadable],
] as const)("converts %s history visibility", (visibility, expected) => {
  expect(historyVisibilityToRust(visibility)).toBe(expected);
});

it.each([
  ["all-devices", CollectStrategy.allDevices],
  [
    "error-on-verified-user-problems",
    CollectStrategy.errorOnUnverifiedUserProblem,
  ],
  ["identity-based", CollectStrategy.identityBasedStrategy],
  ["only-trusted-devices", CollectStrategy.onlyTrustedDevices],
] as const)("selects the %s sharing strategy", (name, create) => {
  const actual = deviceCollectStrategyToRust(name);
  const expected = create();
  expect(actual.eq(expected)).toBe(true);
  actual.free();
  expected.free();
});

describe("encryptionSettingsToRust", () => {
  const base = {
    algorithm: "m.megolm.v1.aes-sha2",
    historyVisibility: "invited",
  } as const;
  it("accepts settings without optional overrides", () => {
    const result = encryptionSettingsToRust(base);
    expect(result.algorithm).toBe(EncryptionAlgorithm.MegolmV1AesSha2);
    expect(result.historyVisibility).toBe(HistoryVisibility.Invited);
    result.free();
  });

  it("applies the state, rotation and sharing settings", () => {
    const result = encryptionSettingsToRust({
      ...base,
      encryptStateEvents: true,
      rotationPeriodMessages: 15,
      rotationPeriod: 1000000,
      sharingStrategy: "identity-based",
    });
    expect(result.encryptStateEvents).toBe(true);
    expect(result.rotationPeriodMessages).toBe(15n);
    expect(result.rotationPeriod).toBe(1000000n);
    expect(
      result.sharingStrategy.eq(CollectStrategy.identityBasedStrategy()),
    ).toBe(true);
    result.free();
  });
});
