import { systemPrompt } from './facts.js';
import { untilAborted } from './abort.js';

const REQUEST_TIMEOUT_MS = 10_000;

export async function generateReply(client, model, messages, signal, reserve) {
  const retryAfter = await untilAborted(signal, reserve);
  if (retryAfter) return { retryAfter };
  signal.throwIfAborted();

  const input = messages.map(({ role, content }) => ({
    type: role === 'user' ? 'user_input' : 'model_output',
    content: [{ type: 'text', text: content }],
  }));
  const started = Date.now();
  const deadline = new AbortController();
  const timer = setTimeout(() => deadline.abort(new Error('Attempt timed out')), REQUEST_TIMEOUT_MS);
  const attempt = AbortSignal.any([signal, deadline.signal]);
  try {
    const result = await untilAborted(attempt, () => client.interactions.create({
      model, input, system_instruction: systemPrompt, store: false,
      automatic_continuation: false,
      generation_config: { max_output_tokens: 800 },
    }, { signal: attempt, timeout_ms: REQUEST_TIMEOUT_MS, retries: { strategy: 'none' } }));
    if (!result.output_text?.trim()) throw new Error('Empty model response');
    return { response: result.output_text };
  } catch (error) {
    signal.throwIfAborted();
    const status = error.statusCode ?? error.status;
    console.warn('Gemini request failed', { model, ms: Date.now() - started, status: deadline.signal.aborted ? 'timeout' : status ?? error.name });
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
