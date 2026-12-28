export class TaskQueue<T = unknown> {
  #tail = Promise.resolve();

  enqueue<R extends T>(action: () => R | PromiseLike<R>): Promise<Awaited<R>> {
    const result = this.#tail.then(() => action());
    // The caller gets the failure, but the next task always starts.
    this.#tail = result.then(() => {}, () => {});
    // Reuse the native promise and expose its recursively unwrapped type.
    return Promise.resolve(result);
  }
}
