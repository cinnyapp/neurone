import { setImmediate } from "node:timers/promises";
import { ObservableValue } from "./ObservableValue";
import { PendingObservableValue } from "./PendingObservableValue";

describe("PendingObservableValue", () => {
  it("starts pending and forwards the initial value and updates", async () => {
    const source = new ObservableValue(1, "publisher");
    const promise = Promise.resolve(source);
    const pending = new PendingObservableValue(promise);
    const listener = jest.fn();
    pending.subscribe(listener);

    expect(pending.read).toEqual({ pending: true });

    await promise;
    expect(pending.read).toEqual({ value: 1 });

    source.publish("publisher", 2);
    expect(pending.read).toEqual({ value: 2 });
    expect(listener.mock.calls).toEqual([[{ value: 1 }], [{ value: 2 }]]);
  });

  it("preserves the original error on rejection", async () => {
    const error = new Error("Unable to load");
    const pending = new PendingObservableValue(Promise.reject(error));

    await setImmediate();

    expect(pending.read.error).toBe(error);
  });

  it("wraps a rejection that is not an Error", async () => {
    const pending = new PendingObservableValue(Promise.reject("failed"));

    await setImmediate();

    expect(pending.read.error).toEqual(
      new Error("Failed to retrieve observable."),
    );
  });

  it("disposes the resolved source on disposal", async () => {
    const promise = Promise.resolve(new ObservableValue(1, "publisher"));
    const pending = new PendingObservableValue(promise);
    const source = await promise;

    pending.dispose();

    expect(source.isDisposed).toBe(true);
  });

  it("does not dispose the source twice", async () => {
    const promise = Promise.resolve(new ObservableValue(1, "publisher"));
    const pending = new PendingObservableValue(promise);
    const source = await promise;
    source.dispose();

    expect(() => pending.dispose()).not.toThrow();
  });

  it("disposes a source that resolves after disposal", async () => {
    const promise = Promise.resolve(new ObservableValue(1, "publisher"));
    const pending = new PendingObservableValue(promise);
    pending.dispose();

    const source = await promise;

    expect(source.isDisposed).toBe(true);
    expect(pending.read).toEqual({ pending: true });
  });

  it("ignores a rejection after disposal", async () => {
    const pending = new PendingObservableValue(Promise.reject(new Error()));
    pending.dispose();

    await setImmediate();

    expect(pending.read).toEqual({ pending: true });
  });
});
