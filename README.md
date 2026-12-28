# Task queue

Run tasks in FIFO order. Each promise carries its own result or error. A failed task leaves the queue usable.

```ts
import { TaskQueue } from "./index.ts";

const queue = new TaskQueue<number>();
const first = queue.enqueue(async () => 1);
const second = queue.enqueue(() => 2);
await Promise.all([first, second]); // [1, 2]
```

Pass a function. It starts in a microtask. A task can enqueue more work, but awaiting it inside that task deadlocks the queue.

Run `node --test` on Node.js 26, or `npm ci && npm test` to include strict type checks.

[Original inspiration](https://stackoverflow.com/questions/53540348/js-async-await-tasks-queue)
