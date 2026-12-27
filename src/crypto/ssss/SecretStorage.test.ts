import { SecretStorage } from "./SecretStorage";

describe("SecretStorage", () => {
  const entry = { iv: "iv", mac: "mac", ciphertext: "encrypted text" };
  const data = {
    encrypted: { first: entry, second: { ...entry, ciphertext: "other text" } },
  };

  it("lists all key IDs and retrieves the requested entry", () => {
    expect(SecretStorage.getAllKeyId(data)).toEqual(["first", "second"]);
    expect(SecretStorage.getEncryptedData("second", data)).toEqual(
      data.encrypted.second,
    );
    expect(SecretStorage.getEncryptedData("unknown", data)).toBeUndefined();
  });

  it.each([null, {}, { encrypted: [] }])(
    "handles missing or invalid encrypted data %p",
    (value) => {
      expect(SecretStorage.getAllKeyId(value)).toEqual([]);
      expect(SecretStorage.getEncryptedData("first", value)).toBeUndefined();
    },
  );

  it.each([{ iv: "" }, { mac: 123 }, { ciphertext: undefined }])(
    "rejects an invalid entry field %p",
    (override) => {
      const encrypted = { first: { ...entry, ...override } };
      expect(
        SecretStorage.getEncryptedData("first", { encrypted }),
      ).toBeUndefined();
    },
  );
});
