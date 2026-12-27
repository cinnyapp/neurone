import { makeRequest } from "./request";
import { getClient } from "../api/wellKnown/matrix";
import { getRoomSummary } from "../api/matrix/client/v1/roomSummary";

const baseUrl = "https://matrix.example.org";

test("client discovery uses Fetch's default redirect handling", async () => {
  const fetchFunc = jest.fn().mockResolvedValue(new Response());
  const request = makeRequest(fetchFunc, baseUrl, {});
  await request(getClient({}));

  const [url, init] = fetchFunc.mock.calls[0];
  const discovery = new Request(url, init);
  expect(discovery.url).toBe(
    "https://matrix.example.org/.well-known/matrix/client",
  );
  expect(discovery.redirect).toBe("follow");
  expect(discovery.headers.has("Authorization")).toBe(false);
});

test("room summaries accept a bearer header without adding it to the URL", async () => {
  const fetchFunc = jest.fn().mockResolvedValue(new Response());
  const request = makeRequest(fetchFunc, baseUrl, {
    headers: { Authorization: "Bearer token" },
  });
  await request(
    getRoomSummary({ pathParams: { roomIdOrAlias: "#policy:server.name" } }),
  );

  const [url, init] = fetchFunc.mock.calls[0];
  expect(url).toBe(
    "https://matrix.example.org/_matrix/client/v1/room_summary/%23policy%3Aserver.name",
  );
  expect(init.headers.get("Authorization")).toBe("Bearer token");
});

test("makeRequest sends the endpoint request and returns the response", async () => {
  const response = new Response();
  const fetchFunc = jest.fn().mockResolvedValue(response);
  const request = makeRequest(fetchFunc, baseUrl, {
    method: "GET",
    body: "default",
    credentials: "omit",
  });
  const body = JSON.stringify({ name: "Test room" });

  const result = await request({ method: "POST", path: "/createRoom", body });

  expect(fetchFunc).toHaveBeenCalledTimes(1);
  expect(fetchFunc).toHaveBeenCalledWith(
    "https://matrix.example.org/createRoom",
    expect.objectContaining({ method: "POST", body, credentials: "omit" }),
  );
  expect(result).toBe(response);
});

test("makeRequest copies the configured headers for each request", async () => {
  const headers = new Headers({ Authorization: "Bearer token" });
  const fetchFunc = jest.fn().mockResolvedValue(new Response());
  const request = makeRequest(fetchFunc, baseUrl, { headers });

  await request({ method: "GET", path: "/sync" });
  await request({ method: "GET", path: "/sync" });

  const first = fetchFunc.mock.calls[0][1].headers;
  const second = fetchFunc.mock.calls[1][1].headers;
  expect(first.get("Authorization")).toBe("Bearer token");
  expect(first).not.toBe(headers);
  expect(second).not.toBe(first);
});

test("makeRequest overrides the signal for one request", async () => {
  const signal = new AbortController().signal;
  const override = new AbortController().signal;
  const fetchFunc = jest.fn().mockResolvedValue(new Response());
  const request = makeRequest(fetchFunc, baseUrl, { signal });

  await request({ method: "GET", path: "/sync" }, override);
  await request({ method: "GET", path: "/sync" });

  expect(fetchFunc.mock.calls[0][1].signal).toBe(override);
  expect(fetchFunc.mock.calls[1][1].signal).toBe(signal);
});

test("makeRequest propagates fetch errors", async () => {
  const error = new TypeError("Failed to fetch");
  const fetchFunc = jest.fn().mockRejectedValue(error);
  const request = makeRequest(fetchFunc, baseUrl, {});

  await expect(request({ method: "GET", path: "/sync" })).rejects.toBe(error);
});
