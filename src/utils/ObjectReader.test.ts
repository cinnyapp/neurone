import { ObjectReader } from "./ObjectReader";

describe("ObjectReader", () => {
  it("recognizes empty and populated records", () => {
    expect(ObjectReader.isRecord({})).toBe(true);
    expect(ObjectReader.isRecord({ name: "Alice" })).toBe(true);
  });

  it.each([null, undefined, [], "text", 0, false])(
    "rejects %p as a record",
    (value) => {
      expect(ObjectReader.isRecord(value)).toBe(false);
    },
  );

  describe.each([
    { read: ObjectReader.string, value: "", invalid: 0 },
    { read: ObjectReader.number, value: 0, invalid: "0" },
    { read: ObjectReader.boolean, value: false, invalid: "false" },
    { read: ObjectReader.null, value: null, invalid: "null" },
    { read: ObjectReader.object, value: { id: 1 }, invalid: [] },
    { read: ObjectReader.array, value: [1, 2], invalid: {} },
  ])("$read.name", ({ read, value, invalid }) => {
    it("returns the requested value without coercion", () => {
      expect(read({ value }, "value")).toBe(value);
    });

    it("returns undefined for missing or incorrectly typed values", () => {
      expect(read({}, "value")).toBeUndefined();
      expect(read({ value: invalid }, "value")).toBeUndefined();
    });

    it("ignores non-record inputs", () => {
      expect(read(null, "value")).toBeUndefined();
      expect(read([value], "0")).toBeUndefined();
    });
  });
});
