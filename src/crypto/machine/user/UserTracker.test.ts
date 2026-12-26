import {
  OlmMachine,
  OtherUserIdentity,
  OwnUserIdentity,
  UserId,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "../OutgoingRequests";
import { Device } from "./Device";
import { OwnIdentity, OthersIdentity } from "./Identity";
import { UserTracker } from "./UserTracker";

describe("UserTracker", () => {
  const user = "@alice:example.org";
  const machine = {
    getDevice: jest.fn(),
    getUserDevices: jest.fn(),
    getIdentity: jest.fn(),
    trackedUsers: jest.fn(),
    updateTrackedUsers: jest.fn(),
    markAllTrackedUsersAsDirty: jest.fn(),
  };
  const tracker = new UserTracker(
    machine as unknown as OlmMachine,
    {} as OutgoingRequests,
  );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("looks up a device by user ID and device ID", async () => {
    machine.getDevice.mockResolvedValue({ deviceId: "A" });
    const device = await tracker.getDevice(user, "A");
    expect(machine.getDevice.mock.calls[0].map(String)).toEqual([user, "A"]);
    expect(device).toBeInstanceOf(Device);
    expect(device?.deviceId).toBe("A");
  });

  it("returns undefined for missing devices and identities", async () => {
    await expect(tracker.getDevice(user, "missing")).resolves.toBeUndefined();
    await expect(tracker.getIdentity(user)).resolves.toBeUndefined();
  });

  it("wraps every device for a user", async () => {
    machine.getUserDevices.mockResolvedValue({
      devices: () => [{ deviceId: "A" }, { deviceId: "B" }],
    });
    const devices = await tracker.getUserDevices(user);
    expect(devices.map((device) => device.deviceId)).toEqual(["A", "B"]);
    expect(String(machine.getUserDevices.mock.calls[0][0])).toBe(user);
  });

  it.each([
    { source: OwnUserIdentity, expected: OwnIdentity },
    { source: OtherUserIdentity, expected: OthersIdentity },
  ])("wraps $source.name as $expected.name", async ({ source, expected }) => {
    machine.getIdentity.mockResolvedValue(Object.create(source.prototype));
    await expect(tracker.getIdentity(user)).resolves.toBeInstanceOf(expected);
    expect(String(machine.getIdentity.mock.calls[0][0])).toBe(user);
  });

  it("converts tracked user IDs in both directions", async () => {
    const users = [user, "@bob:example.org"];
    await tracker.track(users);
    const [ids] = machine.updateTrackedUsers.mock.calls[0];
    expect(ids[0]).toBeInstanceOf(UserId);
    expect(ids.map(String)).toEqual(users);
    machine.trackedUsers.mockResolvedValue(new Set(ids));
    await expect(tracker.getAll()).resolves.toEqual(users);
  });

  it("marks all tracked users as dirty", async () => {
    await tracker.markAllAsDirty();
    expect(machine.markAllTrackedUsersAsDirty).toHaveBeenCalledTimes(1);
  });
});
