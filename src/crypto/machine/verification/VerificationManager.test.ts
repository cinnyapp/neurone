import {
  OlmMachine,
  OtherUserIdentity,
  OwnUserIdentity,
  RoomMessageRequest,
  VerificationMethod,
  VerificationRequestPhase,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import type { OutgoingRequests } from "../OutgoingRequests";
import { InboundVerification } from "./InboundVerification";
import { OutboundVerification } from "./OutboundVerification";
import { VerificationManager } from "./VerificationManager";

describe("VerificationManager", () => {
  const sender = "@alice:example.org";
  const roomId = "!room:example.org";
  const type = "m.key.verification.request";
  const event = {
    sender,
    type: "m.room.message",
    content: { msgtype: type },
    event_id: "$event",
    origin_server_ts: 123,
  };
  const machine = {
    getIdentity: jest.fn(),
    getDevice: jest.fn(),
    receiveVerificationEvent: jest.fn(),
    getVerificationRequest: jest.fn(),
  };
  const outgoing = {
    queryKeys: jest.fn(),
    processAll: jest.fn(),
    send: jest.fn(),
  };
  const manager = new VerificationManager(
    machine as unknown as OlmMachine,
    outgoing as unknown as OutgoingRequests,
  );
  const onRequest = jest.fn();
  const flow = {
    weStarted: () => true,
    phase: () => VerificationRequestPhase.Created,
    registerChangesCallback: jest.fn(),
  };
  const methods = [VerificationMethod.SasV1];

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it.each([
    "request",
    "ready",
    "start",
    "done",
    "cancel",
    "accept",
    "key",
    "mac",
  ])("recognizes the %s verification event", (name) => {
    expect(
      VerificationManager.isRelatedEvent({
        ...event,
        type: "m.key.verification." + name,
        content: {},
      }),
    ).toBe(true);
  });

  it.each([
    { type: "m.room.name", content: {} },
    { type: "m.room.message", content: {} },
    { type: "m.room.message", content: { msgtype: "m.text" } },
  ])("ignores unrelated room events %#", async (data) => {
    const other = { ...event, ...data };
    expect(VerificationManager.isRequestEvent(other)).toBe(false);
    await manager.receiveMessageEvent(roomId, other, onRequest);
    expect(machine.receiveVerificationEvent).not.toHaveBeenCalled();
    expect(outgoing.processAll).not.toHaveBeenCalled();
  });

  it("queries sender keys and publishes the incoming room request", async () => {
    machine.getVerificationRequest.mockReturnValue({
      ...flow,
      weStarted: () => false,
    });
    await manager.receiveMessageEvent(roomId, event, onRequest);
    expect(outgoing.queryKeys).toHaveBeenCalledWith([sender]);
    expect(outgoing.queryKeys.mock.invocationCallOrder[0]).toBeLessThan(
      machine.receiveVerificationEvent.mock.invocationCallOrder[0],
    );
    const [body, room] = machine.receiveVerificationEvent.mock.calls[0];
    expect(body).toBe(JSON.stringify(event));
    expect(String(room)).toBe(roomId);
    expect(outgoing.processAll).toHaveBeenCalledTimes(1);
    expect(machine.getVerificationRequest.mock.calls[0].map(String)).toEqual([
      sender,
      event.event_id,
    ]);
    expect(onRequest).toHaveBeenCalledWith(expect.any(InboundVerification));
  });

  it("does not publish a room request missing from the SDK", async () => {
    await manager.receiveMessageEvent(roomId, event, onRequest);
    expect(onRequest).not.toHaveBeenCalled();
  });

  it("processes later stages without requesting keys again", async () => {
    await manager.receiveMessageEvent(
      roomId,
      { ...event, type: "m.key.verification.done" },
      onRequest,
    );
    expect(outgoing.queryKeys).not.toHaveBeenCalled();
    expect(outgoing.processAll).toHaveBeenCalledTimes(1);
    expect(machine.getVerificationRequest).not.toHaveBeenCalled();
  });

  it.each([
    { type: "m.dummy", content: { transaction_id: "txn" } },
    { type, content: {} },
    { type, content: { transaction_id: 123 } },
  ])("ignores unrelated or invalid to-device events %#", (data) => {
    manager.receiveToDeviceEvent({ ...data, sender }, onRequest);
    expect(machine.getVerificationRequest).not.toHaveBeenCalled();
    expect(onRequest).not.toHaveBeenCalled();
  });

  it("looks up to-device requests by transaction ID and publishes only known flows", () => {
    const message = { type, sender, content: { transaction_id: "txn" } };
    manager.receiveToDeviceEvent(message, onRequest);
    expect(machine.getVerificationRequest.mock.calls[0].map(String)).toEqual([
      sender,
      "txn",
    ]);
    expect(onRequest).not.toHaveBeenCalled();
    machine.getVerificationRequest.mockReturnValue(flow);
    manager.receiveToDeviceEvent(message, onRequest);
    expect(onRequest).toHaveBeenCalledWith(expect.any(OutboundVerification));
  });

  it("rejects requests for missing identities or devices", async () => {
    await expect(manager.requestVerification(sender, [])).rejects.toThrow(
      "Failed to find own user identity",
    );
    await expect(
      manager.requestDeviceVerification(sender, "A", []),
    ).rejects.toThrow("no device found");
    await expect(
      manager.requestDMVerification(sender, roomId, []),
    ).rejects.toThrow("User identity not found");
    expect(outgoing.send).not.toHaveBeenCalled();
  });

  it("requests self-verification and releases the identity", async () => {
    const request = { id: "self" };
    const identity = Object.assign(Object.create(OwnUserIdentity.prototype), {
      requestVerification: jest.fn().mockResolvedValue([flow, request]),
      free: jest.fn(),
    });
    machine.getIdentity.mockResolvedValue(identity);
    await expect(
      manager.requestVerification(sender, ["m.sas.v1"]),
    ).resolves.toBeInstanceOf(OutboundVerification);
    expect(identity.requestVerification).toHaveBeenCalledWith(methods);
    expect(outgoing.send).toHaveBeenCalledWith(request);
    expect(identity.free).toHaveBeenCalledTimes(1);
  });

  it("sends verification to the selected device and releases it", async () => {
    const request = { id: "device" };
    const device = {
      requestVerification: jest.fn().mockReturnValue([flow, request]),
      free: jest.fn(),
    };
    machine.getDevice.mockResolvedValue(device);
    await expect(
      manager.requestDeviceVerification(sender, "A", ["m.sas.v1"]),
    ).resolves.toBeInstanceOf(OutboundVerification);
    expect(machine.getDevice.mock.calls[0].map(String)).toEqual([sender, "A"]);
    expect(device.requestVerification).toHaveBeenCalledWith(methods);
    expect(outgoing.send).toHaveBeenCalledWith(request);
    expect(device.free).toHaveBeenCalledTimes(1);
  });

  describe("direct messages", () => {
    const identity = Object.assign(Object.create(OtherUserIdentity.prototype), {
      verificationRequestContent: jest.fn(),
      requestVerification: jest.fn(),
      free: jest.fn(),
    });
    beforeEach(() => {
      identity.verificationRequestContent.mockReturnValue(
        JSON.stringify(event.content),
      );
      machine.getIdentity.mockResolvedValue(identity);
    });

    it("starts verification with the event ID returned by the server", async () => {
      identity.requestVerification.mockReturnValue(flow);
      outgoing.send.mockResolvedValue(Response.json({ event_id: "$sent" }));
      await expect(
        manager.requestDMVerification(sender, roomId, ["m.sas.v1"]),
      ).resolves.toBeInstanceOf(OutboundVerification);
      const [request] = outgoing.send.mock.calls[0];
      expect(request).toBeInstanceOf(RoomMessageRequest);
      expect(request.room_id).toBe(roomId);
      expect(request.event_type).toBe("m.room.message");
      expect(JSON.parse(request.body)).toEqual(event.content);
      const [room, id, selected] = identity.requestVerification.mock.calls[0];
      expect([String(room), String(id), selected]).toEqual([
        roomId,
        "$sent",
        methods,
      ]);
      expect(identity.free).toHaveBeenCalledTimes(1);
    });

    it("releases the identity without starting verification on an HTTP error", async () => {
      const data = { errcode: "M_FORBIDDEN" };
      outgoing.send.mockResolvedValue(Response.json(data, { status: 403 }));
      await expect(
        manager.requestDMVerification(sender, roomId, []),
      ).rejects.toMatchObject({ status: 403, data });
      expect(identity.requestVerification).not.toHaveBeenCalled();
      expect(identity.free).toHaveBeenCalledTimes(1);
    });
  });
});
