export class TaskQueue<T = unknown> {
  #tail = Promise.resolve();

  enqueue<R extends T>(action: () => R | PromiseLike<R>): Promise<R> {
    const result = this.#tail.then(() => action());
    // Only the caller sees the failure. The next task always gets a clean start.
    this.#tail = result.then(
      () => {},
      () => {},
    );
    return result;
  }
}
