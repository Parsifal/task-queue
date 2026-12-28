export class TaskQueue<T = unknown> {
  #tail = Promise.resolve();

  enqueue<R extends T>(action: () => R | PromiseLike<R>): Promise<R> {
    const result = this.#tail.then(() => action());
    // The caller gets the failure, but the next task always starts.
    this.#tail = result.then(() => {}, () => {});
    return result;
  }
}
