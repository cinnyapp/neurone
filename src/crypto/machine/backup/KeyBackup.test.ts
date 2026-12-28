import type { OlmMachine } from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "../OutgoingRequests";
import { KeyBackup } from "./KeyBackup";
import type { MegolmSessionData } from "./types";

describe("KeyBackup", () => {
  const machine = {
    backupRoomKeys: jest.fn(),
    getBackupKeys: jest.fn(),
    importBackedUpRoomKeys: jest.fn(),
  };
  const send = jest.fn();
  const info = {
    algorithm: "m.megolm_backup.v1.curve25519-aes-sha2",
    auth_data: {},
    count: 0,
    etag: "tag",
    version: "4",
  };
  const backup = new KeyBackup(
    machine as unknown as OlmMachine,
    { send } as unknown as OutgoingRequests,
    info,
  );
  const roomId = "!room:example.org";
  const session = {
    first_message_index: 0,
    forwarded_count: 0,
    is_verified: true,
    session_data: {
      ephemeral: "ephemeral",
      mac: "mac",
      ciphertext: "ciphertext",
    },
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("skips uploads when there are no pending keys", async () => {
    machine.backupRoomKeys.mockResolvedValue(undefined);
    await expect(backup.backupRoomKeys()).resolves.toBeUndefined();
    expect(send).not.toHaveBeenCalled();
  });

  it("counts sessions across rooms and returns the upload response", async () => {
    const rooms = {
      [roomId]: { sessions: { one: session, two: session } },
      "!other:example.org": { sessions: { three: session } },
    };
    const request = { body: JSON.stringify({ rooms }) };
    const response = new Response();
    machine.backupRoomKeys.mockResolvedValue(request);
    send.mockResolvedValue(response);
    const result = await backup.backupRoomKeys();
    expect(send).toHaveBeenCalledWith(request);
    expect(result?.uploaded).toBe(3);
    expect(result?.response).toBe(response);
  });

  it("refuses to import without a decryption key", async () => {
    machine.getBackupKeys.mockResolvedValue({});
    await expect(backup.importBackup({}, jest.fn())).rejects.toThrow(
      "KeyBackup decryption key not found!",
    );
    expect(machine.importBackedUpRoomKeys).not.toHaveBeenCalled();
  });

  it("skips incomplete sessions and imports valid keys under the correct room and session IDs", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const decrypted: Partial<MegolmSessionData> = {
      session_key: "test-key",
      room_id: roomId,
      shared_history: true,
    };
    const decryptV1 = jest.fn().mockReturnValue(JSON.stringify(decrypted));
    machine.getBackupKeys.mockResolvedValue({ decryptionKey: { decryptV1 } });
    machine.importBackedUpRoomKeys.mockResolvedValue({
      importedCount: 1,
      totalCount: 2,
    });
    const progress = jest.fn();
    const sessions = {
      invalid: { ...session, session_data: {} },
      valid: session,
    };

    const result = await backup.importBackup(
      { [roomId]: { sessions } },
      progress,
    );

    expect(warn).toHaveBeenCalledWith(expect.stringContaining("invalid"));
    expect(decryptV1.mock.calls).toEqual([["ephemeral", "mac", "ciphertext"]]);
    const [rooms, callback, version] =
      machine.importBackedUpRoomKeys.mock.calls[0];
    const [[room, keys]] = rooms;
    expect(String(room)).toBe(roomId);
    expect(keys).toEqual(
      new Map([["valid", { ...decrypted, session_id: "valid" }]]),
    );
    expect(callback).toBe(progress);
    expect(version).toBe(info.version);
    expect(result).toEqual({ imported: 1, total: 2 });
  });

  it("skips an undecryptable session and imports the remaining keys", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("Decryption failed");
    const decryptV1 = jest
      .fn()
      .mockImplementationOnce(() => {
        throw error;
      })
      .mockReturnValue(
        JSON.stringify({ session_key: "valid", shared_history: true }),
      );
    machine.getBackupKeys.mockResolvedValue({ decryptionKey: { decryptV1 } });
    machine.importBackedUpRoomKeys.mockResolvedValue({
      importedCount: 1,
      totalCount: 1,
    });

    const result = await backup.importBackup(
      { [roomId]: { sessions: { bad: session, good: session } } },
      jest.fn(),
    );

    expect(log).toHaveBeenCalledWith(error);
    const [rooms] = machine.importBackedUpRoomKeys.mock.calls[0];
    const [[room, keys]] = rooms;
    expect(String(room)).toBe(roomId);
    expect(keys).toEqual(
      new Map([
        [
          "good",
          { session_id: "good", session_key: "valid", shared_history: true },
        ],
      ]),
    );
    expect(result).toEqual({ imported: 1, total: 1 });
  });
});
