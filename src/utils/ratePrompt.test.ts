// Run: node --experimental-strip-types src/utils/ratePrompt.test.ts
import assert from 'node:assert';
// @ts-ignore -- Node needs the .ts extension, tsc does not allow it
import { EMPTY_STATS, afterGoodSession, shouldAsk } from './ratePrompt.ts';

const after = (...days: number[]) => days.reduce((s, d) => afterGoodSession(s, d), EMPTY_STATS);

assert(!shouldAsk(after(1, 1, 1, 1, 1, 1), 1), 'one busy day is not enough');
assert(!shouldAsk(after(1, 2, 3, 3), 3), 'four sessions are not enough');
const ready = after(1, 1, 2, 2, 3);
assert(shouldAsk(ready, 3));
assert(!shouldAsk({ ...ready, asks: 1, lastAskDay: 3 }, 32), '"Later" waits 30 days');
assert(shouldAsk({ ...ready, asks: 1, lastAskDay: 3 }, 33));
assert(!shouldAsk({ ...ready, asks: 3, lastAskDay: 3 }, 1000), 'never more than three times');
assert(!shouldAsk({ ...ready, finished: true }, 3));
console.log('ratePrompt ok');
