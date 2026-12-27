import assert from "node:assert/strict";
import { test } from "node:test";

import { TaskQueue } from "./index.ts";

test("tasks wait for predecessors and keep their own results", async () => {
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
  await Promise.resolve();
  assert.deepEqual(order, [1]);
  gate.resolve();
  assert.deepEqual(await Promise.all([first, second]), ["done", 3]);
  assert.deepEqual(order, [1, 2, 3]);
});

test("throws and rejections reach their callers without blocking the queue", async () => {
  const queue = new TaskQueue<number>();
  const first = queue.enqueue(() => {
    throw new Error("sync");
  });
  const second = queue.enqueue(() => Promise.reject(new Error("async")));
  const third = queue.enqueue(() => 42);
  await assert.rejects(first, /sync/);
  await assert.rejects(second, /async/);
  assert.equal(await third, 42);
  assert.equal(await queue.enqueue(async () => 7), 7);
});

test("work added from a running task joins the back of the queue", async () => {
  const queue = new TaskQueue<number>();
  const order: number[] = [];
  let last: Promise<number> | undefined;
  const first = queue.enqueue(() => {
    last = queue.enqueue(() => order.push(3));
    return order.push(1);
  });
  const second = queue.enqueue(() => order.push(2));
  await Promise.all([first, second]);
  assert.equal(await last, 3);
  assert.deepEqual(order, [1, 2, 3]);
});
