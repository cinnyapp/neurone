import { Base64 } from "../../utils";
import { AesHmacSha2 } from "./AesHmacSha2";

describe("AesHmacSha2", () => {
  const key = Uint8Array.from({ length: 32 }, (_, index) => index);
  const name = "test.secret";
  const data = {
    iv: "AAAAAAAAAAAAAAAAAAAAAA==",
    ciphertext: "PkdgUoHnXUWFPliWnRU=",
    mac: "Yz50gS5oTaoztBeSykZE6BYhyEJl3ud6tvlepHTHebM=",
  };

  it("matches the ciphertext and MAC for a fixed key and IV", async () => {
    await expect(
      AesHmacSha2.encrypt(key, name, "Hello, Matrix!", data.iv),
    ).resolves.toEqual(data);
    await expect(AesHmacSha2.verify(key, name, data)).resolves.toBe(true);
    await expect(AesHmacSha2.decrypt(key, name, data)).resolves.toBe(
      "Hello, Matrix!",
    );
  });

  it.each(["", "こんにちは 🌏"])(
    "round-trips %p with a generated key and IV",
    async (secret) => {
      const generated = AesHmacSha2.generateRawKey();
      expect(generated).toHaveLength(32);
      const encrypted = await AesHmacSha2.encrypt(generated, name, secret);
      const iv = Base64.decode(encrypted.iv);
      expect(iv).toHaveLength(16);
      expect(iv[8] & 0x80).toBe(0);
      await expect(
        AesHmacSha2.decrypt(generated, name, encrypted),
      ).resolves.toBe(secret);
    },
  );

  it.each(["ciphertext", "mac"] as const)(
    "rejects a modified %s",
    async (field) => {
      const bytes = Base64.decode(data[field]);
      bytes[0] ^= 1;
      const changed = { ...data, [field]: Base64.encode(bytes) };
      await expect(AesHmacSha2.verify(key, name, changed)).resolves.toBe(false);
      await expect(AesHmacSha2.decrypt(key, name, changed)).rejects.toThrow(
        "Invalid MAC",
      );
    },
  );

  it("rejects verification under a different secret name", async () => {
    await expect(AesHmacSha2.verify(key, "other.secret", data)).resolves.toBe(
      false,
    );
  });

  it("derives the expected key metadata for a supplied IV", async () => {
    await expect(AesHmacSha2.driveKeyMetaData(key, data.iv)).resolves.toEqual({
      iv: data.iv,
      mac: "Gv+0yDqPNdj9zSgvL1FUew0ODALBHY/PO5cLnkGX55w=",
    });
  });
});
