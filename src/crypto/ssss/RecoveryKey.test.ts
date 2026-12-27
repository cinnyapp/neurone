import bs58 from "bs58";
import { RecoveryKey } from "./RecoveryKey";

describe("RecoveryKey", () => {
  const key = Uint8Array.from({ length: 32 }, (_, index) => index);
  const encoded = "EsSz ykH7 LCZx 7Cae cmKD wcmY JRXi Ybtu 8iQ3 t8Ez nRwK pUY1";
  const compact = encoded.replaceAll(" ", "");

  it("encodes a known key in four-character groups", () => {
    expect(RecoveryKey.encode(key)).toBe(encoded);
  });

  it("decodes grouped, ungrouped and multiline input", () => {
    expect(RecoveryKey.decode(encoded)).toEqual(key);
    expect(RecoveryKey.decode(compact)).toEqual(key);
    expect(RecoveryKey.decode(encoded.replaceAll(" ", "\n\t"))).toEqual(key);
  });

  it.each([31, 33])("rejects a raw key of %i bytes", (length) => {
    expect(() => RecoveryKey.encode(new Uint8Array(length))).toThrow(
      "Invalid key length",
    );
  });

  it("rejects malformed Base58 input", () => {
    expect(() => RecoveryKey.decode("0OIl")).toThrow();
  });

  it("rejects an incorrect decoded length", () => {
    expect(() => RecoveryKey.decode("1111")).toThrow(
      "Invalid recovery key length",
    );
  });

  it.each([0, 1])("rejects an invalid prefix byte at index %i", (index) => {
    const bytes = bs58.decode(compact);
    bytes[index] = 0;
    expect(() => RecoveryKey.decode(bs58.encode(bytes))).toThrow(
      "Invalid recovery key prefix",
    );
  });

  it("detects an incorrect checksum", () => {
    const bytes = bs58.decode(compact);
    bytes[bytes.length - 1] ^= 1;
    expect(() => RecoveryKey.decode(bs58.encode(bytes))).toThrow(
      "Invalid recovery key checksum",
    );
  });
});
