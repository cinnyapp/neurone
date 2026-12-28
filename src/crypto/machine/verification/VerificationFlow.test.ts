import {
  Sas,
  VerificationMethod,
  VerificationRequest,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "../OutgoingRequests";
import { SasMethod } from "./SasMethod";
import {
  VerificationFlow,
  CancelableVerificationStage,
  ReadyVerificationStage,
  StartVerificationStage,
  CancelVerificationStage,
} from "./VerificationFlow";

describe("VerificationFlow", () => {
  const send = jest.fn();
  const outgoing = { send } as unknown as OutgoingRequests;
  const source = {
    flowId: "flow",
    roomId: "!room:example.org",
    otherUserId: "@alice:example.org",
    timeRemainingMillis: jest.fn(),
    timedOut: jest.fn(),
    isSelfVerification: () => false,
    cancel: jest.fn(),
    startSas: jest.fn(),
    getVerification: jest.fn(),
  };
  const request = source as unknown as VerificationRequest;
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("exposes the flow, room, other user and remaining time", () => {
    source.timeRemainingMillis.mockReturnValue(1000);
    source.timedOut.mockReturnValue(false);
    const flow = new VerificationFlow(outgoing, request);
    expect(flow).toMatchObject({
      id: "flow",
      roomId: source.roomId,
      otherUserId: source.otherUserId,
      selfVerification: false,
      timeout: 1000,
      timedOut: false,
    });
  });

  it("handles missing timeout and room information", () => {
    const flow = new VerificationFlow(outgoing, {
      timeRemainingMillis: () => null,
    } as unknown as VerificationRequest);
    expect(flow.timeout).toBeUndefined();
    expect(flow.roomId).toBeUndefined();
  });

  it("sends a cancellation only when provided", async () => {
    const stage = new CancelableVerificationStage(outgoing, request);
    expect(stage.id).toBe(source.flowId);
    const cancel = { id: "cancel" };
    source.cancel.mockReturnValueOnce(cancel);
    await stage.cancel();
    await stage.cancel();
    expect(send.mock.calls).toEqual([[cancel]]);
  });

  it("reports methods supported by the other party", () => {
    const ready = new ReadyVerificationStage(outgoing, request);
    expect(ready.methods).toEqual([]);
    const other = {
      ...source,
      theirSupportedMethods: [VerificationMethod.SasV1],
    };
    expect(
      new ReadyVerificationStage(
        outgoing,
        other as unknown as VerificationRequest,
      ).methods,
    ).toEqual(["m.sas.v1"]);
  });

  it("starts SAS and sends only the returned request", async () => {
    const ready = new ReadyVerificationStage(outgoing, request);
    const start = { id: "start" };
    source.startSas
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce([{}, undefined])
      .mockResolvedValueOnce([{}, start]);
    await ready.startSas();
    await ready.startSas();
    await ready.startSas();
    expect(send.mock.calls).toEqual([[start]]);
  });

  it("wraps a SAS method once it becomes available", () => {
    const stage = new StartVerificationStage(outgoing, request);
    expect(stage.method).toBeUndefined();
    const sas = Object.create(Sas.prototype, {
      isCancelled: { value: () => false },
      isDone: { value: () => false },
      hasBeenAccepted: { value: () => false },
      registerChangesCallback: { value: jest.fn() },
    });
    source.getVerification.mockReturnValue(sas);
    expect(stage.method).toBeInstanceOf(SasMethod);
  });

  it("uses the cancellation details or the user cancellation default", () => {
    const cancelled = new CancelVerificationStage(outgoing, request);
    expect(cancelled).toMatchObject({ code: "m.user", reason: "m.user" });
    const timedOut = {
      ...source,
      cancelInfo: { cancelCode: () => "m.timeout", reason: () => "Expired" },
    };
    expect(
      new CancelVerificationStage(
        outgoing,
        timedOut as unknown as VerificationRequest,
      ),
    ).toMatchObject({ code: "m.timeout", reason: "Expired" });
  });
});
