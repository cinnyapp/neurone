import type { Sas } from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "../OutgoingRequests";
import {
  SasMethod,
  SasAcceptStage,
  SasStartStage,
  SasDoneState,
  SasCancelState,
} from "./SasMethod";

describe("SasMethod", () => {
  const send = jest.fn();
  const sendMultiple = jest.fn();
  const outgoing = { send, sendMultiple } as unknown as OutgoingRequests;
  const sdk = {
    registerChangesCallback: jest.fn(),
    isCancelled: jest.fn(),
    isDone: jest.fn(),
    hasBeenAccepted: jest.fn(),
    accept: jest.fn(),
    cancel: jest.fn(),
    cancelWithCode: jest.fn(),
    confirm: jest.fn(),
    emoji: jest.fn(),
    decimals: jest.fn(),
    cancelInfo: jest.fn(),
  };
  const sas = sdk as unknown as Sas;
  const start = new SasStartStage(outgoing, sas);
  const accepted = new SasAcceptStage(outgoing, sas);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("publishes the accepted and completed stages in sequence", async () => {
    const method = new SasMethod(outgoing, sas);
    const [change] = sdk.registerChangesCallback.mock.calls[0];
    const listener = jest.fn();
    method.stage.subscribe(listener);
    expect(method.stage.read).toBeInstanceOf(SasStartStage);
    sdk.hasBeenAccepted.mockReturnValue(true);
    await change();
    expect(method.stage.read).toBeInstanceOf(SasAcceptStage);
    sdk.isDone.mockReturnValue(true);
    await change();
    expect(method.stage.read).toBeInstanceOf(SasDoneState);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("reports the cancellation code and reason", () => {
    sdk.isCancelled.mockReturnValue(true);
    sdk.cancelInfo.mockReturnValue({
      cancelCode: () => "m.timeout",
      reason: () => "Timed out",
    });
    const method = new SasMethod(outgoing, sas);
    expect(method.stage.read).toBeInstanceOf(SasCancelState);
    expect(method.stage.read).toMatchObject({
      code: "m.timeout",
      reason: "Timed out",
    });
  });

  it("defaults to user cancellation without details", () => {
    const cancelled = new SasCancelState(outgoing, sas);
    expect(cancelled.code).toBe("m.user");
    expect(cancelled.reason).toBe("m.user");
  });

  it.each([
    { action: "accept", run: () => start.accept(), operation: sdk.accept },
    {
      action: "cancel before acceptance",
      run: () => start.cancel(),
      operation: sdk.cancel,
    },
    {
      action: "cancel after acceptance",
      run: () => accepted.cancel(),
      operation: sdk.cancel,
    },
    {
      action: "mismatch",
      run: () => accepted.mismatch(),
      operation: sdk.cancelWithCode,
    },
  ])(
    "sends a request for $action only when supplied",
    async ({ run, operation }) => {
      const request = { id: "request" };
      operation.mockReturnValueOnce(request);
      await run();
      await run();
      expect(send.mock.calls).toEqual([[request]]);
    },
  );

  it("uses the SAS mismatch cancellation code", async () => {
    await accepted.mismatch();
    expect(sdk.cancelWithCode).toHaveBeenCalledWith("m.mismatched_sas");
  });

  it("returns emoji symbols and descriptions when available", () => {
    expect(accepted.emoji).toBeUndefined();
    sdk.emoji.mockReturnValue([{ symbol: "🐶", description: "Dog" }]);
    expect(accepted.emoji).toEqual([{ emoji: "🐶", description: "Dog" }]);
  });

  it("returns decimals only when three numbers are available", () => {
    expect(accepted.decimals).toBeUndefined();
    sdk.decimals
      .mockReturnValueOnce([1234, 2345])
      .mockReturnValueOnce(new Uint16Array([1234, 2345, 3456]));
    expect(accepted.decimals).toBeUndefined();
    expect(accepted.decimals).toEqual([1234, 2345, 3456]);
  });

  it("sends all confirmation requests when the values match", async () => {
    const requests = [{ id: "1" }, { id: "2" }];
    sdk.confirm.mockResolvedValueOnce(requests);
    await accepted.match();
    await accepted.match();
    expect(sendMultiple.mock.calls).toEqual([[requests]]);
  });
});
