# Task queue

Run one task at a time in submission order. Each call returns a promise for
its own result. A thrown error or rejected promise leaves the queue usable.

```ts
import { TaskQueue } from "./index.ts";

const queue = new TaskQueue<number>();
const first = queue.enqueue(async () => 1);
const second = queue.enqueue(() => 2);
console.log(await Promise.all([first, second])); // [1, 2]
```

Pass a function so work starts only when its turn arrives. The first task
starts in a microtask. The queue drains automatically and no longer exposes
`dequeue()`. Awaiting another task on the same queue from a running task
would block both.

Run `node --test` on Node.js 24.2+ without installing dependencies.

[Original inspiration](https://stackoverflow.com/questions/53540348/js-async-await-tasks-queue)
