# Task queue

Run one function at a time in submission order. Each call returns a promise
for its own result. If a task throws or rejects, the next one still runs.

```ts
import { TaskQueue } from "./index.ts";

const queue = new TaskQueue<number>();
const first = queue.enqueue(async () => 1);
const second = queue.enqueue(() => 2);
console.log(await Promise.all([first, second])); // [1, 2]
```

Pass a function so the work starts only when its turn arrives. The first
task starts in a microtask. A running task can enqueue more work, but
awaiting that work inside the task would deadlock the queue.

Run `node --test` on Node.js 26. No install step.

[Original inspiration](https://stackoverflow.com/questions/53540348/js-async-await-tasks-queue)
