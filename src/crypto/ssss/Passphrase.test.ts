import { pbkdf2Sync } from "node:crypto";
import { Passphrase } from "./Passphrase";

describe("Passphrase", () => {
  it("generates a salt and records the default derivation parameters", async () => {
    const { key, passphrase } = await Passphrase.create("test passphrase");
    expect(key).toHaveLength(32);
    expect(passphrase).toEqual({
      algorithm: "m.pbkdf2",
      salt: expect.stringMatching(/^[a-f0-9]{32}$/),
      iterations: 500000,
      bits: 256,
    });
  });

  it("matches PBKDF2-SHA512 for a Unicode passphrase and explicit settings", async () => {
    const text = "test café";
    const options = { salt: "固定", iterations: 1000, bits: 512 };
    const { key, passphrase } = await Passphrase.create(text, options);
    const expected = pbkdf2Sync(
      text,
      options.salt,
      options.iterations,
      64,
      "sha512",
    );
    expect(key).toEqual(new Uint8Array(expected));
    expect(passphrase).toEqual({ algorithm: "m.pbkdf2", ...options });
    await expect(Passphrase.derive(text, passphrase)).resolves.toEqual(key);
  });

  it("uses 256 bits when stored metadata omits the key length", async () => {
    const key = await Passphrase.derive("test", {
      algorithm: "m.pbkdf2",
      salt: "salt",
      iterations: 1000,
    });
    expect(key).toEqual(
      new Uint8Array(pbkdf2Sync("test", "salt", 1000, 32, "sha512")),
    );
  });
});
