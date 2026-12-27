import {
  VerificationMethod,
  VerificationRequest,
  VerificationRequestPhase as Phase,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "../OutgoingRequests";
import {
  InboundVerification,
  InboundRequestStage,
} from "./InboundVerification";
import {
  ReadyVerificationStage,
  StartVerificationStage,
  DoneVerificationStage,
  CancelVerificationStage,
} from "./VerificationFlow";

describe("InboundVerification", () => {
  const send = jest.fn();
  const outgoing = { send } as unknown as OutgoingRequests;
  const request = {
    phase: jest.fn(),
    registerChangesCallback: jest.fn(),
    acceptWithMethods: jest.fn(),
    ourSupportedMethods: [VerificationMethod.SasV1],
  };
  const verification = request as unknown as VerificationRequest;

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it.each([
    [Phase.Created, InboundRequestStage],
    [Phase.Requested, InboundRequestStage],
    [Phase.Ready, ReadyVerificationStage],
    [Phase.Transitioned, StartVerificationStage],
    [Phase.Done, DoneVerificationStage],
    [Phase.Cancelled, CancelVerificationStage],
    [-1, CancelVerificationStage],
  ] as const)("selects the stage for phase %i", (phase, stage) => {
    request.phase.mockReturnValue(phase);
    const flow = new InboundVerification(outgoing, verification);
    expect(flow.stage.read).toBeInstanceOf(stage);
  });

  it("publishes the new stage when the SDK reports a change", async () => {
    request.phase.mockReturnValue(Phase.Requested);
    const flow = new InboundVerification(outgoing, verification);
    const listener = jest.fn();
    flow.stage.subscribe(listener);
    request.phase.mockReturnValue(Phase.Ready);
    const [change] = request.registerChangesCallback.mock.calls[0];
    await change();
    expect(flow.stage.read).toBeInstanceOf(ReadyVerificationStage);
    expect(listener).toHaveBeenCalledWith(flow.stage.read);
  });

  it("accepts selected methods and sends the ready request", async () => {
    const stage = new InboundRequestStage(outgoing, verification);
    const ready = { id: "ready" };
    request.acceptWithMethods.mockReturnValue(ready);
    expect(stage.methods).toEqual(["m.sas.v1"]);
    await stage.ready(["m.sas.v1", "m.qr_code.scan.v1"]);
    expect(request.acceptWithMethods).toHaveBeenCalledWith([
      VerificationMethod.SasV1,
      VerificationMethod.QrCodeScanV1,
    ]);
    expect(send).toHaveBeenCalledWith(ready);
  });

  it("handles absent methods and an empty acceptance result", async () => {
    const stage = new InboundRequestStage(outgoing, {
      acceptWithMethods: request.acceptWithMethods,
    } as unknown as VerificationRequest);
    expect(stage.methods).toEqual([]);
    await stage.ready([]);
    expect(send).not.toHaveBeenCalled();
  });
});
