import { setImmediate } from "node:timers/promises";
import {
  KeysClaimRequest,
  KeysQueryRequest,
  OlmMachine,
  SignatureUploadRequest,
  UserId,
} from "@matrix-org/matrix-sdk-crypto-wasm";
import { MatrixRequestRetrier } from "../../utils";
import { OutgoingRequests } from "./OutgoingRequests";
import { OutgoingRequestSender } from "./OutgoingRequestSender";

describe("OutgoingRequests", () => {
  const olmMachine = {
    markRequestAsSent: jest.fn(),
    outgoingRequests: jest.fn(),
    getMissingSessions: jest.fn(),
    queryKeysForUsers: jest.fn(),
  };
  const request = jest.fn();
  const sleep = jest.fn();
  const users = ["@alice:example.org", "@bob:example.org"];
  const claim = new KeysClaimRequest("claim", "{}");
  const query = new KeysQueryRequest("query", "{}");
  const signature = new SignatureUploadRequest("", "{}");
  let outgoing: OutgoingRequests;

  beforeEach(() => {
    jest.resetAllMocks();
    request.mockImplementation(async () => new Response("{}"));
    outgoing = new OutgoingRequests(
      olmMachine as unknown as OlmMachine,
      new OutgoingRequestSender(request, new AbortController().signal),
      new MatrixRequestRetrier(sleep),
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    claim.free();
    query.free();
    signature.free();
  });

  it("retries a rate limit and marks only the successful response as sent", async () => {
    const body = JSON.stringify({ device_keys: {} });
    const success = new Response(body);
    request
      .mockResolvedValueOnce(
        Response.json(
          { errcode: "M_LIMIT_EXCEEDED", retry_after_ms: 100 },
          { status: 429 },
        ),
      )
      .mockResolvedValueOnce(success);

    const response = await outgoing.send(query);

    expect(request).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(100);
    expect(olmMachine.markRequestAsSent.mock.calls).toEqual([
      [query.id, query.type, body],
    ]);
    expect(response).toBe(success);
    await expect(response.text()).resolves.toBe(body);
  });

  it("returns an HTTP error without marking the request as sent", async () => {
    const response = new Response("unavailable", { status: 503 });
    request.mockResolvedValueOnce(response);

    await expect(outgoing.send(query)).resolves.toBe(response);
    expect(olmMachine.markRequestAsSent).not.toHaveBeenCalled();
  });

  it("skips marking a successful request without an ID", async () => {
    await outgoing.send(signature);

    expect(request).toHaveBeenCalledTimes(1);
    expect(olmMachine.markRequestAsSent).not.toHaveBeenCalled();
  });

  it("propagates a single request failure", async () => {
    const error = new Error("Offline");
    request.mockRejectedValueOnce(error);

    await expect(outgoing.send(query)).rejects.toBe(error);
    expect(olmMachine.markRequestAsSent).not.toHaveBeenCalled();
  });

  it("logs a failed request and continues the batch", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    request.mockRejectedValueOnce(new Error("Offline"));

    await outgoing.sendMultiple([claim, query]);

    expect(log).toHaveBeenCalledWith("OutgoingRequests: Error: Offline");
    expect(request).toHaveBeenCalledTimes(2);
    expect(olmMachine.markRequestAsSent.mock.calls).toEqual([
      [query.id, query.type, "{}"],
    ]);
  });

  it("waits for earlier requests to be marked before fetching pending ones", async () => {
    let marked = false;
    olmMachine.markRequestAsSent.mockImplementationOnce(async () => {
      await setImmediate();
      marked = true;
    });
    olmMachine.outgoingRequests.mockImplementation(async () =>
      marked ? [query] : [claim, query],
    );

    await Promise.all([outgoing.send(claim), outgoing.processAll()]);

    expect(olmMachine.markRequestAsSent.mock.calls).toEqual([
      [claim.id, claim.type, "{}"],
      [query.id, query.type, "{}"],
    ]);
  });

  it("claims missing sessions for the supplied users", async () => {
    olmMachine.getMissingSessions.mockResolvedValue(claim);

    await outgoing.claimKeys(users);

    const ids: UserId[] = olmMachine.getMissingSessions.mock.calls[0][0];
    expect(ids.map(String)).toEqual(users);
    expect(olmMachine.markRequestAsSent).toHaveBeenCalledWith(
      claim.id,
      claim.type,
      "{}",
    );
  });

  it("skips the claim request when no sessions are missing", async () => {
    olmMachine.getMissingSessions.mockResolvedValue(null);

    await outgoing.claimKeys(users);

    expect(request).not.toHaveBeenCalled();
  });

  it("queries device keys for the supplied users", async () => {
    olmMachine.queryKeysForUsers.mockReturnValue(query);

    await outgoing.queryKeys(users);

    const ids: UserId[] = olmMachine.queryKeysForUsers.mock.calls[0][0];
    expect(ids.map(String)).toEqual(users);
    expect(olmMachine.markRequestAsSent).toHaveBeenCalledWith(
      query.id,
      query.type,
      "{}",
    );
  });
});
