import { randomBase64Url, randomString } from "./randomString";

afterEach(() => {
  jest.restoreAllMocks();
});

describe("randomString", () => {
  it("returns 64 lowercase hexadecimal characters by default", () => {
    expect(randomString()).toMatch(/^[0-9a-f]{64}$/);
  });

  it("encodes each requested byte as two hexadecimal digits", () => {
    const getRandomValues = jest
      .spyOn(globalThis.crypto, "getRandomValues")
      .mockReturnValueOnce(new Uint8Array([0, 15, 16, 255]));

    expect(randomString(4)).toBe("000f10ff");
    expect(getRandomValues).toHaveBeenCalledWith(new Uint8Array(4));
  });

  it("returns an empty string for zero bytes", () => {
    expect(randomString(0)).toBe("");
  });
});

describe("randomBase64Url", () => {
  it("returns 43 unpadded Base64url characters by default", () => {
    expect(randomBase64Url()).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("replaces plus and slash and removes padding", () => {
    const getRandomValues = jest
      .spyOn(globalThis.crypto, "getRandomValues")
      .mockReturnValueOnce(new Uint8Array([251, 255]));

    expect(randomBase64Url(2)).toBe("-_8");
    expect(getRandomValues).toHaveBeenCalledWith(new Uint8Array(2));
  });

  it("returns an empty string for zero bytes", () => {
    expect(randomBase64Url(0)).toBe("");
  });
});
