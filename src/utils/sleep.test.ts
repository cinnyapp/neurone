import { sleep } from "./sleep";

describe("sleep", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("resolves only after the requested delay", async () => {
    const onResolve = jest.fn();
    sleep(100).then(onResolve);

    await jest.advanceTimersByTimeAsync(99);
    expect(onResolve).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(1);
    expect(onResolve).toHaveBeenCalledWith(undefined);
  });

  it("waits for the timer even when the delay is zero", async () => {
    const onResolve = jest.fn();
    sleep(0).then(onResolve);

    await Promise.resolve();
    expect(onResolve).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(0);
    expect(onResolve).toHaveBeenCalledTimes(1);
  });
});
