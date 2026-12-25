import { ComputedObservableValue } from "./ComputedObservableValue";
import { ObservableValue } from "./ObservableValue";

describe("ComputedObservableValue", () => {
  it("computes the total initially and when either input changes", () => {
    const price = new ObservableValue(5, "price");
    const quantity = new ObservableValue(2, "quantity");
    const total = new ComputedObservableValue(
      () => price.read * quantity.read,
      [price, quantity],
    );

    expect(total.read).toBe(10);

    price.publish("price", 6);
    expect(total.read).toBe(12);

    quantity.publish("quantity", 3);
    expect(total.read).toBe(18);
  });

  it("notifies subscribers only when the computed value changes", () => {
    const count = new ObservableValue(1, "count");
    const isEmpty = new ComputedObservableValue(
      () => count.read === 0,
      [count],
    );
    const listener = jest.fn();
    isEmpty.subscribe(listener);

    count.publish("count", 2);
    expect(listener).not.toHaveBeenCalled();

    count.publish("count", 0);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(true);
  });

  it("unsubscribes from all dependencies on disposal", () => {
    const first = new ObservableValue(1, "first");
    const second = new ObservableValue(2, "second");
    const compute = jest.fn(() => first.read + second.read);
    const sum = new ComputedObservableValue(compute, [first, second]);

    sum.dispose();
    first.publish("first", 3);
    second.publish("second", 4);

    expect(compute).toHaveBeenCalledTimes(1);
  });
});
