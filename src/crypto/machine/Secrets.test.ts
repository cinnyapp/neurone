import { OlmMachine, SecretsBundle } from "@matrix-org/matrix-sdk-crypto-wasm";
import { Secrets } from "./Secrets";

describe("Secrets", () => {
  const machine = {
    exportSecretsBundle: jest.fn(),
    importSecretsBundle: jest.fn(),
    getSecretsFromInbox: jest.fn(),
    deleteSecretsFromInbox: jest.fn(),
    pushSecretToVerifiedDevices: jest.fn(),
    requestMissingSecretsIfNeeded: jest.fn(),
  };
  const secrets = new Secrets(machine as unknown as OlmMachine);
  const name = "m.megolm_backup.v1";

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it("exports the JSON representation of the bundle", async () => {
    const data = { cross_signing: {} };
    machine.exportSecretsBundle.mockResolvedValue({ to_json: () => data });
    await expect(secrets.exportBundle()).resolves.toEqual(data);
  });

  it("imports a bundle parsed from the supplied JSON", async () => {
    const data = { cross_signing: {} };
    const bundle = {} as SecretsBundle;
    const parse = jest
      .spyOn(SecretsBundle, "from_json")
      .mockReturnValue(bundle);
    await secrets.importBundle(data);
    expect(parse).toHaveBeenCalledWith(data);
    expect(machine.importSecretsBundle).toHaveBeenCalledWith(bundle);
  });

  it("reads and deletes inbox entries by name", async () => {
    const values = new Set(["first", "second"]);
    machine.getSecretsFromInbox.mockResolvedValue(values);
    await expect(secrets.getFromInbox(name)).resolves.toEqual(values);
    expect(machine.getSecretsFromInbox).toHaveBeenCalledWith(name);
    await secrets.deleteFromInbox(name);
    expect(machine.deleteSecretsFromInbox).toHaveBeenCalledWith(name);
  });

  it("pushes the named secret to verified devices", async () => {
    await secrets.pushSecretToVerifiedDevices(name);
    expect(machine.pushSecretToVerifiedDevices).toHaveBeenCalledWith(name);
  });

  it.each([true, false])(
    "reports whether missing secrets were requested: %s",
    async (requested) => {
      machine.requestMissingSecretsIfNeeded.mockResolvedValue(requested);
      await expect(secrets.requestMissingSecretsIfNeeded()).resolves.toBe(
        requested,
      );
    },
  );
});
