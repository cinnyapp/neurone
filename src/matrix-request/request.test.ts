import { makeRequest } from "./request";

const baseUrl = "https://matrix.example.org";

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
