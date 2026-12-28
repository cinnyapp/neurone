import {
  KeysBackupRequest,
  KeysClaimRequest,
  KeysQueryRequest,
  KeysUploadRequest,
  OutgoingRequest,
  RoomMessageRequest,
  SignatureUploadRequest,
  ToDeviceRequest,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import { OutgoingRequestSender } from "./OutgoingRequestSender";

describe("OutgoingRequestSender", () => {
  const body = JSON.stringify({ example: true });
  const signal = new AbortController().signal;
  const request = jest.fn();
  const sender = new OutgoingRequestSender(request, signal);
  let outgoing: OutgoingRequest | undefined;

  afterEach(() => {
    outgoing?.free();
    outgoing = undefined;
    request.mockReset();
  });

  it.each([
    {
      create: () => new KeysUploadRequest("id", body),
      method: "POST",
      path: "/keys/upload",
    },
    {
      create: () => new KeysQueryRequest("id", body),
      method: "POST",
      path: "/keys/query",
    },
    {
      create: () => new KeysClaimRequest("id", body),
      method: "POST",
      path: "/keys/claim",
    },
    {
      create: () => new SignatureUploadRequest("id", body),
      method: "POST",
      path: "/keys/signatures/upload",
    },
    {
      create: () => new ToDeviceRequest("id", "m.room.encrypted", "txn", body),
      method: "PUT",
      path: "/sendToDevice/m.room.encrypted/txn",
    },
    {
      create: () =>
        new RoomMessageRequest(
          "id",
          "!room:example.org",
          "txn",
          "m.room.message",
          body,
        ),
      method: "PUT",
      path: "/rooms/!room%3Aexample.org/send/m.room.message/txn",
    },
    {
      create: () => new KeysBackupRequest("id", body, "v1"),
      method: "PUT",
      path: "/room_keys/keys?version=v1",
    },
  ])("dispatches $method $path", async ({ create, method, path }) => {
    outgoing = create();
    const response = new Response();
    request.mockResolvedValue(response);

    await expect(sender.send(outgoing)).resolves.toBe(response);

    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0][0]).toMatchObject({
      method,
      path: `/_matrix/client/v3${path}`,
      requireAuthentication: true,
      body,
    });
    expect(request.mock.calls[0][1]).toBe(signal);
  });

  it("rejects unsupported requests without sending them", async () => {
    await expect(sender.send({} as OutgoingRequest)).rejects.toThrow(
      "Unsupported outgoing request type",
    );
    expect(request).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON before sending the request", async () => {
    outgoing = new KeysUploadRequest("id", "invalid JSON");

    await expect(sender.send(outgoing)).rejects.toThrow(SyntaxError);
    expect(request).not.toHaveBeenCalled();
  });

  it("propagates transport errors", async () => {
    outgoing = new KeysQueryRequest("id", body);
    const error = new Error("Request failed");
    request.mockRejectedValue(error);

    await expect(sender.send(outgoing)).rejects.toBe(error);
  });
});
