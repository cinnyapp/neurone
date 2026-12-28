import type { OlmMachine } from "@matrix-org/matrix-sdk-crypto-wasm";
import { Base64 } from "../../../utils";
import type { OutgoingRequests } from "../OutgoingRequests";
import { BackupManager } from "./BackupManager";
import { KeyBackup } from "./KeyBackup";

describe("BackupManager", () => {
  const key = BackupManager.createBackupKey();
  const info = {
    algorithm: key.algorithm,
    auth_data: { public_key: key.publicKey },
    count: 0,
    etag: "tag",
    version: "7",
  };
  const machine = {
    verifyBackup: jest.fn(),
    getBackupKeys: jest.fn(),
    enableBackupV1: jest.fn(),
    disableBackup: jest.fn(),
    saveBackupDecryptionKey: jest.fn(),
  };
  const manager = new BackupManager(
    machine as unknown as OlmMachine,
    {} as OutgoingRequests,
  );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("matches the generated recovery key to the public key", () => {
    expect(BackupManager.validDecryptionKey(info, key.privateKey)).toBe(true);
  });

  it.each([
    { algorithm: "unsupported" },
    { auth_data: {} },
    { auth_data: { public_key: "other" } },
  ])("rejects incompatible backup metadata %p", (override) => {
    expect(
      BackupManager.validDecryptionKey(
        { ...info, ...override },
        key.privateKey,
      ),
    ).toBe(false);
  });

  it("accepts a trusted signature without reading local keys", async () => {
    machine.verifyBackup.mockResolvedValue({ trusted: () => true });
    await expect(manager.trustedBackup(info)).resolves.toBe(true);
    expect(machine.verifyBackup).toHaveBeenCalledWith(info);
    expect(machine.getBackupKeys).not.toHaveBeenCalled();
  });

  it("requires a matching local key when the signature is untrusted", async () => {
    machine.verifyBackup.mockResolvedValue({ trusted: () => false });
    machine.getBackupKeys.mockResolvedValueOnce({}).mockResolvedValueOnce({
      decryptionKey: { toBase64: () => key.privateKey },
    });
    await expect(manager.trustedBackup(info)).resolves.toBe(false);
    await expect(manager.trustedBackup(info)).resolves.toBe(true);
  });

  it("enables the requested backup version and can disable it", async () => {
    const backup = await manager.enableBackup(info);
    expect(machine.enableBackupV1).toHaveBeenCalledWith(
      key.publicKey,
      info.version,
    );
    expect(backup).toBeInstanceOf(KeyBackup);
    expect(backup.backupInfo).toEqual(info);
    await manager.disableBackup();
    expect(machine.disableBackup).toHaveBeenCalledTimes(1);
  });

  it("requires a public key before enabling uploads", async () => {
    await expect(
      manager.enableBackup({ ...info, auth_data: {} }),
    ).rejects.toThrow("Missing public_key");
    expect(machine.enableBackupV1).not.toHaveBeenCalled();
  });

  it("stores the matching decryption key with its version", async () => {
    await manager.saveDecryptionKey(Base64.decode(key.privateKey), info);
    const [stored, version] = machine.saveBackupDecryptionKey.mock.calls[0];
    expect(stored.toBase64()).toBe(key.privateKey);
    expect(version).toBe(info.version);
    stored.free();
  });

  it("does not store a key from another backup", async () => {
    const other = BackupManager.createBackupKey();
    await expect(
      manager.saveDecryptionKey(Base64.decode(other.privateKey), info),
    ).rejects.toThrow("does not match the backup");
    expect(machine.saveBackupDecryptionKey).not.toHaveBeenCalled();
  });
});
