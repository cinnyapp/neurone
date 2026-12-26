import { postDeviceSigningUpload } from "../api/matrix/client/v3/keys";
import { MatrixUIAData, MatrixUIAHandler } from "./MatrixUIAHandler";

const challenge = {
  session: "session",
  flows: [{ stages: ["m.login.terms", "m.login.dummy"] }],
};

const nextChallenge = (handler: MatrixUIAHandler) =>
  new Promise<MatrixUIAData>((resolve) => {
    const unsubscribe = handler.onUIA.subscribe((data) => {
      unsubscribe();
      resolve(data);
    });
  });

describe("MatrixUIAHandler", () => {
  it.each([
    { status: 200, body: "{}" },
    { status: 403, body: JSON.stringify(challenge) },
    { status: 401, body: JSON.stringify({ errcode: "M_UNKNOWN_TOKEN" }) },
    { status: 401, body: JSON.stringify({ flows: {} }) },
    { status: 401, body: "invalid JSON" },
  ])(
    "returns $status with $body without starting UIA",
    async ({ status, body }) => {
      const handler = new MatrixUIAHandler();
      const listener = jest.fn();
      handler.onUIA.subscribe(listener);
      const response = new Response(body, { status });
      const request = jest.fn().mockResolvedValue(response);

      await expect(handler.execute(request)).resolves.toBe(response);

      expect(request).toHaveBeenCalledTimes(1);
      expect(listener).not.toHaveBeenCalled();
      await expect(response.text()).resolves.toBe(body);
    },
  );

  it("waits for authentication at each stage and retries with the supplied data", async () => {
    const handler = new MatrixUIAHandler();
    const terms = { type: "m.login.terms", session: challenge.session };
    const dummy = { type: "m.login.dummy", session: challenge.session };
    const updated = { ...challenge, completed: [terms.type] };
    const success = new Response();
    const request = jest
      .fn()
      .mockResolvedValueOnce(Response.json(challenge, { status: 401 }))
      .mockResolvedValueOnce(Response.json(updated, { status: 401 }))
      .mockResolvedValueOnce(success);

    const first = nextChallenge(handler);
    const result = handler.execute(request);
    await expect(first).resolves.toEqual(challenge);
    expect(request.mock.calls).toEqual([[undefined]]);

    const second = nextChallenge(handler);
    handler.retry(terms);
    await expect(second).resolves.toEqual(updated);
    expect(request.mock.calls).toEqual([[undefined], [terms]]);

    handler.retry(dummy);
    await expect(result).resolves.toBe(success);
    expect(request.mock.calls).toEqual([[undefined], [terms], [dummy]]);
  });

  it("retries a device signing upload with only the OAuth session in auth", async () => {
    const handler = new MatrixUIAHandler();
    const url = "https://account.example.org/reset";
    const oauth = {
      session: "oauth-session",
      flows: [{ stages: ["m.oauth"] }],
      params: { "m.oauth": { url } },
    };
    const master_key = {
      keys: { "ed25519:key": "key" },
      usage: ["master"],
      user_id: "@user:example.org",
    };
    const success = Response.json({});
    const request = jest
      .fn()
      .mockResolvedValueOnce(Response.json(oauth, { status: 401 }))
      .mockResolvedValueOnce(success);

    const pending = nextChallenge(handler);
    const result = handler.execute((auth) =>
      request(postDeviceSigningUpload({ body: { master_key, auth } })),
    );
    const { params, session } = await pending;
    expect(params?.["m.oauth"]?.url).toBe(url);
    expect(request).toHaveBeenCalledTimes(1);

    handler.retry({ session });
    await expect(result).resolves.toBe(success);
    expect(request.mock.calls[1][0].body).toBe(
      JSON.stringify({ master_key, auth: { session: oauth.session } }),
    );
  });

  it("returns the original challenge without retrying when cleared", async () => {
    const handler = new MatrixUIAHandler();
    const response = Response.json(challenge, { status: 401 });
    const request = jest.fn().mockResolvedValue(response);
    const pending = nextChallenge(handler);
    const result = handler.execute(request);

    await pending;
    handler.clear();

    await expect(result).resolves.toBe(response);
    expect(request).toHaveBeenCalledTimes(1);
    await expect(response.json()).resolves.toEqual(challenge);
  });
});
