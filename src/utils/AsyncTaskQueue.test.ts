import { setImmediate } from "node:timers/promises";
import { AsyncTaskQueue } from "./AsyncTaskQueue";

describe("AsyncTaskQueue", () => {
  it("runs tasks one at a time in the order they were queued", async () => {
    const queue = new AsyncTaskQueue();
    const events: string[] = [];

    const first = queue.enqueue(async () => {
      events.push("first started");
      await setImmediate();
      events.push("first finished");
    });
    const second = queue.enqueue(async () => {
      events.push("second started");
      await setImmediate();
      events.push("second finished");
    });
    const third = queue.enqueue(async () => {
      events.push("third started");
    });

    await Promise.all([first, second, third]);

    expect(events).toEqual([
      "first started",
      "first finished",
      "second started",
      "second finished",
      "third started",
    ]);
  });

  it("returns each task's result to its caller", async () => {
    const queue = new AsyncTaskQueue();
    const first = queue.enqueue(async () => 1);
    const second = queue.enqueue(async () => "two");

    await expect(first).resolves.toBe(1);
    await expect(second).resolves.toBe("two");
  });

  it("propagates a rejection and continues with the next task", async () => {
    const queue = new AsyncTaskQueue();
    const error = new Error("Task failed");
    const failed = queue.enqueue(() => Promise.reject(error));
    const next = queue.enqueue(async () => "done");

    await expect(failed).rejects.toBe(error);
    await expect(next).resolves.toBe("done");
  });
});
