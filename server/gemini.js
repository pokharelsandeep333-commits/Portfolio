import { systemPrompt } from './facts.js';
import { untilAborted } from './abort.js';

// Leaves about 5s of the 12s request deadline for another model when one hangs.
const ATTEMPT_TIMEOUT_MS = 7_000;
// Upstream trouble that another model may not share. A bad request or key fails everywhere.
const BUSY_STATUSES = new Set([408, 429, 500, 502, 503, 504, 529]);
// Fastest first, so a backup can still answer inside the request deadline.
export const BACKUP_ORDER = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash'];

// Tries the visitor's model, then the others while each one is busy. Charges
// the daily budget once per question. `model` is set only when a backup answered.
export async function generateReply(client, model, messages, signal, reserve) {
  const retryAfter = await untilAborted(signal, reserve);
  if (retryAfter) return { retryAfter };

  const input = messages.map(({ role, content }) => ({
    type: role === 'user' ? 'user_input' : 'model_output',
    content: [{ type: 'text', text: content }],
  }));
  let failure;
  for (const candidate of [model, ...BACKUP_ORDER.filter((id) => id !== model)]) {
    signal.throwIfAborted();
    const started = Date.now();
    const deadline = new AbortController();
    const timer = setTimeout(() => deadline.abort(new Error('Attempt timed out')), ATTEMPT_TIMEOUT_MS);
    const attempt = AbortSignal.any([signal, deadline.signal]);
    try {
      const result = await untilAborted(attempt, () => client.interactions.create({
        model: candidate, input, system_instruction: systemPrompt, store: false,
        automatic_continuation: false,
        generation_config: { max_output_tokens: 800 },
      }, { signal: attempt, timeout_ms: ATTEMPT_TIMEOUT_MS, retries: { strategy: 'none' } }));
      if (!result.output_text?.trim()) throw new Error('Empty model response');
      if (candidate === model) return { response: result.output_text };
      console.info('Gemini backup answered', { model: candidate, ms: Date.now() - started });
      return { response: result.output_text, model: candidate };
    } catch (error) {
      const timedOut = deadline.signal.aborted;
      const status = error.statusCode ?? error.status;
      if (!signal.aborted || timedOut) {
        console.warn('Gemini request failed', { model: candidate, ms: Date.now() - started, status: timedOut ? 'timeout' : status ?? error.name });
      }
      signal.throwIfAborted();
      if (!timedOut && !BUSY_STATUSES.has(status)) throw error;
      failure = error;
    } finally {
      clearTimeout(timer);
    }
  }
  throw failure;
}
