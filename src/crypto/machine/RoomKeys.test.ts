import {
  EncryptionAlgorithm,
  HistoryVisibility,
  OlmMachine,
  StoredRoomKeyBundleData,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "./OutgoingRequests";
import { RoomKeys } from "./RoomKeys";

describe("RoomKeys", () => {
  const roomId = "!room:example.org";
  const inviter = "@alice:example.org";
  const machine = {
    roomKeyForwardingEnabled: false,
    roomKeyRequestsEnabled: true,
    roomKeyCounts: jest.fn(),
    hasDownloadedAllRoomKeys: jest.fn(),
    setHasDownloadedAllRoomKeys: jest.fn(),
    shareRoomKey: jest.fn(),
    buildRoomKeyBundle: jest.fn(),
    shareRoomKeyBundleData: jest.fn(),
    getReceivedRoomKeyBundleData: jest.fn(),
    receiveRoomKeyBundle: jest.fn(),
    storeRoomPendingKeyBundle: jest.fn(),
    clearRoomPendingKeyBundle: jest.fn(),
    getPendingKeyBundleDetailsForRoom: jest.fn(),
    getAllRoomsPendingKeyBundles: jest.fn(),
    importExportedRoomKeys: jest.fn(),
    exportRoomKeys: jest.fn(),
  };
  const sendMultiple = jest.fn();
  const keys = new RoomKeys(
    machine as unknown as OlmMachine,
    { sendMultiple } as unknown as OutgoingRequests,
  );
  const settings = {
    algorithm: "m.megolm.v1.aes-sha2",
    historyVisibility: "joined",
  } as const;

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("round-trips an empty key export through the SDK", () => {
    const encrypted = RoomKeys.encryptExportedRoomKeys(
      "[]",
      "test passphrase",
      10000,
    );
    expect(encrypted).not.toBe("[]");
    expect(RoomKeys.decryptExportedRoomKeys(encrypted, "test passphrase")).toBe(
      "[]",
    );
  });

  it("controls key forwarding and key requests independently", () => {
    expect(keys.roomKeyForwardingEnabled).toBe(false);
    expect(keys.roomKeyRequestsEnabled).toBe(true);
    keys.roomKeyForwardingEnabled = true;
    keys.roomKeyRequestsEnabled = false;
    expect(machine.roomKeyForwardingEnabled).toBe(true);
    expect(machine.roomKeyRequestsEnabled).toBe(false);
  });

  it("reports key counts and tracks downloads by room", async () => {
    machine.roomKeyCounts.mockResolvedValue({ total: 8, backedUp: 3 });
    machine.hasDownloadedAllRoomKeys.mockResolvedValue(true);
    await expect(keys.count()).resolves.toEqual({ total: 8, backedUp: 3 });
    await keys.setDownloadedAllRoomKeys(roomId);
    await expect(keys.hasDownloadedAllRoomKeys(roomId)).resolves.toBe(true);
    expect(String(machine.setHasDownloadedAllRoomKeys.mock.calls[0][0])).toBe(
      roomId,
    );
    expect(String(machine.hasDownloadedAllRoomKeys.mock.calls[0][0])).toBe(
      roomId,
    );
  });

  it("shares the room key with the requested users and settings", async () => {
    const users = [inviter, "@bob:example.org"];
    const requests = [{ id: "1" }, { id: "2" }];
    machine.shareRoomKey.mockResolvedValue(requests);
    await keys.shareRoomKey(roomId, users, settings);
    const [room, recipients, options] = machine.shareRoomKey.mock.calls[0];
    expect(String(room)).toBe(roomId);
    expect(recipients.map(String)).toEqual(users);
    expect(options.algorithm).toBe(EncryptionAlgorithm.MegolmV1AesSha2);
    expect(options.historyVisibility).toBe(HistoryVisibility.Joined);
    expect(sendMultiple).toHaveBeenCalledWith(requests);
  });

  it("skips sending when the SDK produces no requests", async () => {
    machine.shareRoomKey.mockResolvedValue(undefined);
    await keys.shareRoomKey(roomId, [inviter], settings);
    expect(sendMultiple).not.toHaveBeenCalled();
  });

  it("returns the bundle data and shares its media reference", async () => {
    const data = {
      encryptedData: new Uint8Array([1, 2]),
      mediaEncryptionInfo: "info",
    };
    const requests = [{ id: "bundle" }];
    machine.buildRoomKeyBundle.mockResolvedValue(data);
    machine.shareRoomKeyBundleData.mockResolvedValue(requests);
    await expect(keys.bundleRoomKeys(roomId)).resolves.toEqual(data);
    await keys.shareRoomKeysBundle(
      roomId,
      inviter,
      "mxc://example.org/file",
      data.mediaEncryptionInfo,
    );
    const [user, room, uri, info] =
      machine.shareRoomKeyBundleData.mock.calls[0];
    expect([String(user), String(room), uri, info]).toEqual([
      inviter,
      roomId,
      "mxc://example.org/file",
      "info",
    ]);
    expect(sendMultiple).toHaveBeenCalledWith(requests);
  });

  it("returns undefined for unavailable bundles", async () => {
    await expect(keys.bundleRoomKeys(roomId)).resolves.toBeUndefined();
    await expect(
      keys.getReceivedRoomKeysBundle(roomId, inviter),
    ).resolves.toBeUndefined();
    await expect(
      keys.getPendingKeyBundleDetailsForRoom(roomId),
    ).resolves.toBeUndefined();
  });

  it("receives the stored bundle with its encrypted bytes", async () => {
    const bundle = {} as StoredRoomKeyBundleData;
    const bytes = new Uint8Array([3, 4]);
    machine.getReceivedRoomKeyBundleData.mockResolvedValue(bundle);
    await expect(keys.getReceivedRoomKeysBundle(roomId, inviter)).resolves.toBe(
      bundle,
    );
    expect(
      machine.getReceivedRoomKeyBundleData.mock.calls[0].map(String),
    ).toEqual([roomId, inviter]);
    await keys.receiveRoomKeysBundle(bundle, bytes);
    expect(machine.receiveRoomKeyBundle).toHaveBeenCalledWith(bundle, bytes);
  });

  it("stores, lists and clears pending bundle details", async () => {
    const details = {
      inviteAcceptedAtMillis: 123,
      inviterId: { toString: () => inviter },
      roomId: { toString: () => roomId },
    };
    const expected = { inviteAcceptedTs: 123, inviter, roomId };
    machine.getPendingKeyBundleDetailsForRoom.mockResolvedValue(details);
    machine.getAllRoomsPendingKeyBundles.mockResolvedValue([details]);
    await keys.storeRoomPendingKeyBundle(roomId, inviter);
    expect(machine.storeRoomPendingKeyBundle.mock.calls[0].map(String)).toEqual(
      [roomId, inviter],
    );
    await expect(
      keys.getPendingKeyBundleDetailsForRoom(roomId),
    ).resolves.toEqual(expected);
    await expect(keys.getAllRoomsPendingKeyBundles()).resolves.toEqual([
      expected,
    ]);
    await keys.clearRoomPendingKeyBundle(roomId);
    expect(String(machine.clearRoomPendingKeyBundle.mock.calls[0][0])).toBe(
      roomId,
    );
  });

  it("passes through import progress and reports imported and total counts", async () => {
    const progress = jest.fn();
    machine.importExportedRoomKeys.mockResolvedValue({
      importedCount: 1,
      totalCount: 2,
    });
    await expect(keys.importRoomKeysFromJson("[]", progress)).resolves.toEqual({
      imported: 1,
      total: 2,
    });
    expect(machine.importExportedRoomKeys).toHaveBeenCalledWith("[]", progress);
  });

  it("exports every room key", async () => {
    machine.exportRoomKeys.mockResolvedValue("[]");
    await expect(keys.exportRoomKeysToJson()).resolves.toBe("[]");
    const [include] = machine.exportRoomKeys.mock.calls[0];
    expect(include({ roomId })).toBe(true);
  });
});
