import { Disposer } from "./Disposer";

describe("Disposer", () => {
  it("waits until run to call functions and dispose objects", () => {
    const disposer = new Disposer();
    const callback = jest.fn();
    const disposable = { dispose: jest.fn() };

    disposer.collect(callback, disposable);

    expect(callback).not.toHaveBeenCalled();
    expect(disposable.dispose).not.toHaveBeenCalled();

    disposer.run();

    expect(callback).toHaveBeenCalledTimes(1);
    expect(disposable.dispose).toHaveBeenCalledTimes(1);
  });

  it("runs each distinct callback once across multiple collect calls", () => {
    const disposer = new Disposer();
    const first = jest.fn();
    const second = jest.fn();

    disposer.collect(first, second);
    disposer.collect(first);
    disposer.run();

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("clears disposables after a run and allows collecting them again", () => {
    const disposer = new Disposer();
    const disposable = { dispose: jest.fn() };

    disposer.collect(disposable);
    disposer.run();
    disposer.run();

    expect(disposable.dispose).toHaveBeenCalledTimes(1);

    disposer.collect(disposable);
    disposer.run();

    expect(disposable.dispose).toHaveBeenCalledTimes(2);
  });
});
