import { Base64 } from "./Base64";

describe("Base64", () => {
  it.each([
    { bytes: [], encoded: "" },
    { bytes: [102], encoded: "Zg==" },
    { bytes: [251, 255], encoded: "+/8=" },
    { bytes: [0, 255, 128], encoded: "AP+A" },
  ])("encodes and decodes $bytes", ({ bytes, encoded }) => {
    const data = new Uint8Array(bytes);

    expect(Base64.encode(data)).toBe(encoded);
    expect(Base64.decode(encoded)).toEqual(data);
  });

  it("decodes unpadded Base64 and Base64url strings", () => {
    expect(Base64.decode("Zg")).toEqual(new Uint8Array([102]));
    expect(Base64.decode("-_8")).toEqual(new Uint8Array([251, 255]));
  });

  it("encodes and decodes binary data without Buffer", () => {
    const buffer = globalThis.Buffer;
    const data = new Uint8Array([251, 255]);

    try {
      Reflect.set(globalThis, "Buffer", undefined);
      expect(Base64.encode(data)).toBe("+/8=");
      expect(Base64.decode("-_8")).toEqual(data);
    } finally {
      globalThis.Buffer = buffer;
    }
  });
});
