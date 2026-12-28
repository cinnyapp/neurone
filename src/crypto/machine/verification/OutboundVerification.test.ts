import {
  VerificationMethod,
  VerificationRequest,
  VerificationRequestPhase as Phase,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "../OutgoingRequests";
import {
  OutboundVerification,
  OutboundRequestStage,
} from "./OutboundVerification";
import {
  ReadyVerificationStage,
  StartVerificationStage,
  DoneVerificationStage,
  CancelVerificationStage,
} from "./VerificationFlow";

describe("OutboundVerification", () => {
  const outgoing = {} as OutgoingRequests;

  it.each([
    [Phase.Created, OutboundRequestStage],
    [Phase.Requested, OutboundRequestStage],
    [Phase.Ready, ReadyVerificationStage],
    [Phase.Transitioned, StartVerificationStage],
    [Phase.Done, DoneVerificationStage],
    [Phase.Cancelled, CancelVerificationStage],
    [-1, CancelVerificationStage],
  ] as const)(
    "publishes the stage for phase %i when the request changes",
    async (phase, stage) => {
      const request = {
        phase: jest.fn().mockReturnValue(Phase.Created),
        registerChangesCallback: jest.fn(),
      };
      const flow = new OutboundVerification(
        outgoing,
        request as unknown as VerificationRequest,
      );
      expect(flow.stage.read).toBeInstanceOf(OutboundRequestStage);
      const listener = jest.fn();
      flow.stage.subscribe(listener);

      request.phase.mockReturnValue(phase);
      const [change] = request.registerChangesCallback.mock.calls[0];
      await change();

      expect(flow.stage.read).toBeInstanceOf(stage);
      expect(listener).toHaveBeenCalledWith(flow.stage.read);
    },
  );

  it("lists the methods offered in the outgoing request", () => {
    const request = {
      ourSupportedMethods: [
        VerificationMethod.QrCodeShowV1,
        VerificationMethod.SasV1,
      ],
    };
    const stage = new OutboundRequestStage(
      outgoing,
      request as unknown as VerificationRequest,
    );
    expect(stage.methods).toEqual(["m.qr_code.show.v1", "m.sas.v1"]);
  });

  it("returns an empty list when no methods are available", () => {
    const stage = new OutboundRequestStage(outgoing, {} as VerificationRequest);
    expect(stage.methods).toEqual([]);
  });
});
