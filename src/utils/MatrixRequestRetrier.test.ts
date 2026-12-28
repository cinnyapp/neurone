import { MatrixRequestRetrier } from "./MatrixRequestRetrier";

const rateLimited = (retryAfterMs?: number | string) =>
  Response.json(
    { errcode: "M_LIMIT_EXCEEDED", retry_after_ms: retryAfterMs },
    { status: 429 },
  );

describe("MatrixRequestRetrier", () => {
  it.each([
    { status: 200, body: "{}" },
    { status: 503, body: JSON.stringify({ errcode: "M_LIMIT_EXCEEDED" }) },
    { status: 429, body: JSON.stringify({ errcode: "M_UNKNOWN" }) },
    { status: 429, body: "invalid JSON" },
  ])(
    "returns $status with $body without retrying",
    async ({ status, body }) => {
      const sleep = jest.fn();
      const retrier = new MatrixRequestRetrier(sleep);
      const response = new Response(body, { status });
      const operation = jest.fn().mockResolvedValue(response);

      await expect(retrier.execute(operation)).resolves.toBe(response);

      expect(operation).toHaveBeenCalledTimes(1);
      expect(sleep).not.toHaveBeenCalled();
      await expect(response.text()).resolves.toBe(body);
    },
  );

  it("uses each server delay, including zero, before retrying", async () => {
    const sleep = jest.fn();
    const retrier = new MatrixRequestRetrier(sleep);
    const success = new Response();
    const operation = jest
      .fn()
      .mockResolvedValueOnce(rateLimited(750))
      .mockResolvedValueOnce(rateLimited(0))
      .mockResolvedValueOnce(success);

    await expect(retrier.execute(operation)).resolves.toBe(success);

    expect(operation).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls).toEqual([[750], [0]]);
  });

  it.each([undefined, -1, "500"])(
    "uses the configured delay when retry_after_ms is %p",
    async (delay) => {
      const sleep = jest.fn();
      const retrier = new MatrixRequestRetrier(sleep, {
        defaultRetryAfterMs: 250,
      });
      const operation = jest
        .fn()
        .mockResolvedValueOnce(rateLimited(delay))
        .mockResolvedValueOnce(new Response());

      await retrier.execute(operation);

      expect(sleep.mock.calls).toEqual([[250]]);
    },
  );

  it.each([
    { maxRetries: undefined, retries: 5 },
    { maxRetries: 2, retries: 2 },
    { maxRetries: 0, retries: 0 },
  ])("stops after $retries retries", async ({ maxRetries, retries }) => {
    const sleep = jest.fn();
    const retrier = new MatrixRequestRetrier(sleep, { maxRetries });
    const operation = jest.fn().mockResolvedValue(rateLimited());

    await expect(retrier.execute(operation)).rejects.toThrow(
      "Maximum retries exceeded for rate limited request",
    );

    expect(operation).toHaveBeenCalledTimes(retries + 1);
    expect(sleep.mock.calls).toEqual(Array(retries).fill([5000]));
  });

  it("returns no retry delay for malformed JSON", async () => {
    const response = new Response("invalid JSON", { status: 429 });

    await expect(
      MatrixRequestRetrier.getRetryAfterMs(response),
    ).resolves.toBeUndefined();
  });
});
