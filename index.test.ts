import assert from "node:assert/strict";
import { test } from "node:test";

import { TaskQueue } from "./index.ts";

test("tasks wait for predecessors and return their own results", async () => {
  const queue = new TaskQueue();
  const gate = Promise.withResolvers<void>();
  const order: number[] = [];
  const first = queue.enqueue(async () => {
    order.push(1);
    await gate.promise;
    order.push(2);
    return "done";
  });
  const second = queue.enqueue(() => order.push(3));

  assert.deepEqual(order, []);
  await Promise.resolve();
  assert.deepEqual(order, [1]);
  gate.resolve();
  assert.deepEqual(await Promise.all([first, second]), ["done", 3]);
  assert.deepEqual(order, [1, 2, 3]);
});

test("neither throws nor rejections block later work", async () => {
  const queue = new TaskQueue<number>();
  const first = queue.enqueue(() => { throw new Error("sync"); });
  const second = queue.enqueue(() => Promise.reject(new Error("async")));
  const third = queue.enqueue(() => 42);
  await assert.rejects(first, /sync/);
  await assert.rejects(second, /async/);
  assert.equal(await third, 42);
  assert.equal(await queue.enqueue(async () => 7), 7);
});

test("work enqueued inside a task joins the back of the queue", async () => {
  const queue = new TaskQueue();
  const order: number[] = [];
  const first = queue.enqueue(() => {
    order.push(1);
    return { last: queue.enqueue(() => order.push(3)) };
  });
  const second = queue.enqueue(() => order.push(2));
  const [{ last }] = await Promise.all([first, second]);
  assert.equal(await last, 3);
  assert.deepEqual(order, [1, 2, 3]);
});

test("the result type follows promise resolution even for an explicit promise type", async () => {
  const queue = new TaskQueue();
  const result: Promise<number> = queue.enqueue<Promise<number>>(() => Promise.resolve(42));
  assert.equal(await result, 42);
});
