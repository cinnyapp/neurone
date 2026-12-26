import {
  OlmMachine,
  PlainTextToDeviceEvent,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import { ToDevicePlainText } from "./events";
import { SyncChanges } from "./SyncChanges";

describe("SyncChanges", () => {
  const receiveSyncChanges = jest.fn();
  const sync = new SyncChanges({ receiveSyncChanges } as unknown as OlmMachine);

  beforeEach(() => {
    receiveSyncChanges.mockReset();
  });

  it("supplies empty collections when sync data is missing", async () => {
    receiveSyncChanges.mockResolvedValue([]);
    await expect(sync.receive({})).resolves.toEqual([]);
    const [events, devices, counts, fallback] =
      receiveSyncChanges.mock.calls[0];
    expect(events).toBe("[]");
    expect(devices.changed).toEqual([]);
    expect(devices.left).toEqual([]);
    expect(counts).toEqual(new Map());
    expect(fallback).toEqual(new Set());
  });

  it("converts device changes, key counts and processed events", async () => {
    const event = {
      type: "m.dummy",
      sender: "@alice:example.org",
      content: {},
    };
    const deviceLists = { changed: [event.sender], left: ["@bob:example.org"] };
    const raw = Object.create(PlainTextToDeviceEvent.prototype, {
      rawEvent: { value: JSON.stringify(event) },
    });
    receiveSyncChanges.mockResolvedValue([raw]);
    const result = await sync.receive({
      toDeviceEvents: [event],
      deviceLists,
      oneTimeKeysCounts: { signed_curve25519: 0, curve25519: 5 },
      unusedFallbackKeys: ["signed_curve25519", "signed_curve25519"],
    });

    const [events, devices, counts, fallback] =
      receiveSyncChanges.mock.calls[0];
    expect(events).toBe(JSON.stringify([event]));
    expect(devices.changed.map(String)).toEqual(deviceLists.changed);
    expect(devices.left.map(String)).toEqual(deviceLists.left);
    expect(counts).toEqual(
      new Map([
        ["signed_curve25519", 0],
        ["curve25519", 5],
      ]),
    );
    expect(fallback).toEqual(new Set(["signed_curve25519"]));
    expect(result[0]).toBeInstanceOf(ToDevicePlainText);
    expect(result[0].event).toEqual(event);
  });

  it("propagates sync errors", async () => {
    const error = new Error("Sync failed");
    receiveSyncChanges.mockRejectedValue(error);
    await expect(sync.receive({})).rejects.toBe(error);
  });
});
