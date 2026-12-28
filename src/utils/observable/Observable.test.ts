import { Observable } from "./Observable";

describe("Observable", () => {
  let observable: Observable<number>;

  beforeEach(() => {
    observable = new Observable<number>("publisher");
  });

  it("delivers each value once per distinct listener", () => {
    const first = jest.fn();
    const second = jest.fn();
    observable.subscribe(first);
    observable.subscribe(second);
    observable.subscribe(first);

    observable.publish("publisher", 1);
    observable.publish("publisher", 2);

    expect(first.mock.calls).toEqual([[1], [2]]);
    expect(second.mock.calls).toEqual([[1], [2]]);
  });

  it("returns a callback that removes only its own listener", () => {
    const first = jest.fn();
    const second = jest.fn();
    const unsubscribe = observable.subscribe(first);
    observable.subscribe(second);

    unsubscribe();
    observable.publish("publisher", 1);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(1);
  });

  it("stops notifying a listener passed to unsubscribe", () => {
    const listener = jest.fn();
    observable.subscribe(listener);
    observable.publish("publisher", 1);

    observable.unsubscribe(listener);
    observable.publish("publisher", 2);

    expect(listener.mock.calls).toEqual([[1]]);
  });

  it("rejects an invalid publisher key without notifying listeners", () => {
    const listener = jest.fn();
    observable.subscribe(listener);

    expect(() => observable.publish("other", 1)).toThrow(
      "Only the publisher can perform this action.",
    );
    expect(listener).not.toHaveBeenCalled();
  });

  it("rejects subscribe, publish and dispose after disposal", () => {
    const error = "Cannot operate on a disposed Observable.";
    expect(observable.isDisposed).toBe(false);

    observable.dispose();

    expect(observable.isDisposed).toBe(true);
    expect(() => observable.subscribe(jest.fn())).toThrow(error);
    expect(() => observable.publish("publisher", 1)).toThrow(error);
    expect(() => observable.dispose()).toThrow(error);
  });
});
