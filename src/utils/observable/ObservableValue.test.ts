import { ObservableValue } from "./ObservableValue";

describe("ObservableValue", () => {
  let observable: ObservableValue<number>;

  beforeEach(() => {
    observable = new ObservableValue(0, "publisher");
  });

  it("updates the stored value before notifying listeners", () => {
    const listener = jest.fn(() => observable.read);
    observable.subscribe(listener);
    expect(observable.read).toBe(0);

    observable.publish("publisher", 1);

    expect(listener).toHaveBeenCalledWith(1);
    expect(listener).toHaveReturnedWith(1);
    expect(observable.read).toBe(1);
  });

  it("stops notifying listeners removed by either unsubscribe method", () => {
    const first = jest.fn();
    const second = jest.fn();
    const unsubscribe = observable.subscribe(first);
    observable.subscribe(second);

    unsubscribe();
    observable.publish("publisher", 1);
    observable.unsubscribe(second);
    observable.publish("publisher", 2);

    expect(first).not.toHaveBeenCalled();
    expect(second.mock.calls).toEqual([[1]]);
    expect(observable.read).toBe(2);
  });

  it("rejects unauthorized updates without changing the value", () => {
    const listener = jest.fn();
    observable.subscribe(listener);

    expect(() => observable.publish("other", 1)).toThrow(
      "Only the publisher can perform this action.",
    );
    expect(observable.read).toBe(0);
    expect(listener).not.toHaveBeenCalled();
  });

  it("only allows the publisher to register a disposal callback", () => {
    const callback = jest.fn();

    expect(() => observable.onDispose("other", callback)).toThrow(
      "Only the publisher can perform this action.",
    );
    observable.dispose();

    expect(callback).not.toHaveBeenCalled();
  });

  it("keeps the original disposal callback when a second is rejected", () => {
    const callback = jest.fn();
    observable.onDispose("publisher", callback);

    expect(() => observable.onDispose("publisher", jest.fn())).toThrow(
      "Dispose callback already registered.",
    );
    expect(callback).not.toHaveBeenCalled();

    observable.dispose();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("rejects subscribe, publish and dispose after disposal", () => {
    const error = "Cannot operate on a disposed ObservableValue.";
    expect(observable.isDisposed).toBe(false);

    observable.dispose();

    expect(observable.isDisposed).toBe(true);
    expect(() => observable.subscribe(jest.fn())).toThrow(error);
    expect(() => observable.publish("publisher", 1)).toThrow(error);
    expect(() => observable.dispose()).toThrow(error);
    expect(observable.read).toBe(0);
  });
});
