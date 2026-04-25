// Types for 0111 AI Chat Interface

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  providerLogo: string;
  capabilities: string[];
  paramCount?: string;
  serverless: boolean;
  inputPrice: number;
  outputPrice: number;
  description: string;
  maxTokens: number;
  supportsVision: boolean;
  supportsThinking: boolean;
  contextLength?: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  reasoning?: string;
  timestamp: number;
  model?: string;
  status: 'pending' | 'streaming' | 'complete' | 'error';
  attachments?: Attachment[];
  thinkingTime?: number;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  expiresAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  createdAt: number;
  updatedAt: number;
}

export interface Agent {
  id: string;
  name: string;
  avatar: string;
  description: string;
  systemPrompt: string;
  model: string;
  temperature: number;
}

export interface APISettings {
  temperature: number;
  top_p: number;
  top_k: number;
  max_tokens: number;
  presence_penalty: number;
  frequency_penalty: number;
  repetition_penalty: number;
  min_p: number;
  seed: number | null;
  n: number;
  logprobs: number;
  echo: boolean;
  reasoning_enabled: boolean;
  reasoning_effort: 'low' | 'medium' | 'high';
  response_format: 'text' | 'json_object' | 'json_schema';
  stop: string[];
  safety_model: string;
}

export type Theme = 'dark' | 'light';
