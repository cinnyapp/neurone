import { KeyStorage } from "./KeyStorage";

describe("KeyStorage", () => {
  const algorithm = "m.secret_storage.v1.aes-hmac-sha2";
  const passphrase = {
    algorithm: "m.pbkdf2",
    salt: "test",
    iterations: 100000,
    bits: 256,
  };

  it("builds default and per-key account data identifiers", () => {
    expect(KeyStorage.defaultKeyIdentifier()).toBe(
      "m.secret_storage.default_key",
    );
    expect(KeyStorage.keyIdentifier("abc")).toBe("m.secret_storage.key.abc");
  });

  it("reads only string default key IDs", () => {
    expect(KeyStorage.getDefaultKeyId({ key: "abc" })).toBe("abc");
    expect(KeyStorage.getDefaultKeyId({ key: 1 })).toBeUndefined();
    expect(KeyStorage.getDefaultKeyId({})).toBeUndefined();
  });

  it("reads a supported description with passphrase metadata", () => {
    const data = {
      algorithm,
      name: "Backup",
      iv: "iv",
      mac: "mac",
      passphrase,
    };
    expect(KeyStorage.getKeyDescription(data)).toStrictEqual(data);
  });

  it.each([null, {}, { algorithm: "unknown" }])(
    "rejects an invalid key description %p",
    (data) => {
      expect(KeyStorage.getKeyDescription(data)).toBeUndefined();
    },
  );

  it("accepts a description without optional metadata", () => {
    expect(KeyStorage.getKeyDescription({ algorithm })).toEqual({ algorithm });
  });

  it.each([
    { algorithm: undefined },
    { algorithm: "unsupported" },
    { salt: 123 },
    { iterations: "100000" },
  ])(
    "ignores an invalid passphrase field %p without dropping the key",
    (override) => {
      const result = KeyStorage.getKeyDescription({
        algorithm,
        passphrase: { ...passphrase, ...override },
      });
      expect(result).toEqual({ algorithm });
    },
  );
});
