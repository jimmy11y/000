import type { AIModel, Message, APISettings } from '@/types';
import { getDecryptedApiKey } from '@/store/useAppStore';

const TOGETHER_API_BASE = 'https://api.together.xyz/v1';

interface StreamChunk {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    delta: {
      role?: string;
      content?: string;
      reasoning_content?: string;
      reasoning?: string;
    };
    finish_reason: string | null;
  }>;
}

function buildRequestBody(
  model: AIModel,
  messages: Array<{ role: string; content: string }>,
  settings: APISettings,
  stream: boolean
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    model: model.id,
    messages,
    stream,
  };

  if (settings.max_tokens > 0) body.max_tokens = settings.max_tokens;
  if (settings.temperature >= 0) body.temperature = settings.temperature;
  if (settings.top_p >= 0) body.top_p = settings.top_p;
  if (settings.top_k > 0) body.top_k = settings.top_k;
  if (settings.presence_penalty !== 0) body.presence_penalty = settings.presence_penalty;
  if (settings.frequency_penalty !== 0) body.frequency_penalty = settings.frequency_penalty;
  if (settings.repetition_penalty !== 1) body.repetition_penalty = settings.repetition_penalty;
  if (settings.min_p > 0) body.min_p = settings.min_p;
  if (settings.seed !== null) body.seed = settings.seed;
  if (settings.n > 1) body.n = settings.n;
  if (settings.logprobs > 0) body.logprobs = settings.logprobs;
  if (settings.echo) body.echo = true;
  if (settings.stop.length > 0) body.stop = settings.stop;
  if (settings.safety_model) body.safety_model = settings.safety_model;
  if (settings.reasoning_enabled) {
    body.reasoning = { enabled: true };
    if (settings.reasoning_effort) body.reasoning_effort = settings.reasoning_effort;
  }
  if (settings.response_format !== 'text') {
    body.response_format = { type: settings.response_format };
  }

  return body;
}

export class TogetherAIService {
  private apiKey: string;
  private settings: APISettings;

  constructor(encryptedApiKey: string, settings: APISettings) {
    this.apiKey = getDecryptedApiKey(encryptedApiKey);
    this.settings = settings;
  }

  async *streamChatCompletion(
    messages: Message[],
    model: AIModel,
    systemPrompt?: string
  ): AsyncGenerator<{ content?: string; reasoning?: string; done: boolean; error?: string }> {
    const formattedMessages = this.formatMessages(messages, systemPrompt);

    try {
      const response = await fetch(`${TOGETHER_API_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(buildRequestBody(model, formattedMessages, this.settings, true)),
      });

      if (!response.ok) {
        const error = await response.text();
        yield { done: true, error: `API Error: ${response.status} - ${error}` };
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        yield { done: true, error: 'No response body' };
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed === 'data: [DONE]') continue;
          if (!trimmed.startsWith('data: ')) continue;

          try {
            const data: StreamChunk = JSON.parse(trimmed.slice(6));
            const delta = data.choices?.[0]?.delta;

            if (delta) {
              const content = delta.content || '';
              const reasoning = delta.reasoning_content || delta.reasoning || '';

              yield {
                content: content || undefined,
                reasoning: reasoning || undefined,
                done: false,
              };
            }

            if (data.choices?.[0]?.finish_reason) {
              yield { done: true };
              return;
            }
          } catch {
            // Skip malformed chunks
          }
        }
      }

      yield { done: true };
    } catch (err) {
      yield { done: true, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  }

  private formatMessages(messages: Message[], systemPrompt?: string): Array<{ role: string; content: string }> {
    const formatted: Array<{ role: string; content: string }> = [];

    if (systemPrompt) {
      formatted.push({ role: 'system', content: systemPrompt });
    }

    for (const msg of messages) {
      if (msg.role === 'system') continue;
      formatted.push({ role: msg.role, content: msg.content });
    }

    return formatted;
  }

  async chatCompletion(
    messages: Message[],
    model: AIModel,
    systemPrompt?: string
  ): Promise<{ content: string; reasoning?: string; error?: string }> {
    const formattedMessages = this.formatMessages(messages, systemPrompt);

    try {
      const response = await fetch(`${TOGETHER_API_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(buildRequestBody(model, formattedMessages, this.settings, false)),
      });

      if (!response.ok) {
        const error = await response.text();
        return { content: '', error: `API Error: ${response.status} - ${error}` };
      }

      const data = await response.json();
      const message = data.choices?.[0]?.message;

      return {
        content: message?.content || '',
        reasoning: message?.reasoning_content || message?.reasoning || '',
      };
    } catch (err) {
      return { content: '', error: err instanceof Error ? err.message : 'Unknown error' };
    }
  }
}
