import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIModel, Message, Conversation, Agent, Attachment, APISettings, Theme } from '@/types';

const CORRECT_PASSWORD = '2099';

function simpleEncrypt(text: string): string {
  if (!text) return '';
  const key = [0x4f, 0x33, 0x21, 0x91, 0x77, 0x12, 0x55, 0x88];
  const bytes = new TextEncoder().encode(text);
  const encrypted = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    encrypted[i] = bytes[i] ^ key[i % key.length];
  }
  let result = '';
  for (let i = 0; i < encrypted.length; i++) {
    result += String.fromCharCode(encrypted[i]);
  }
  return btoa(result);
}

function simpleDecrypt(encoded: string): string {
  if (!encoded) return '';
  try {
    const key = [0x4f, 0x33, 0x21, 0x91, 0x77, 0x12, 0x55, 0x88];
    const decoded = atob(encoded);
    const bytes = new Uint8Array(decoded.length);
    for (let i = 0; i < decoded.length; i++) {
      bytes[i] = decoded.charCodeAt(i);
    }
    const decrypted = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      decrypted[i] = bytes[i] ^ key[i % key.length];
    }
    return new TextDecoder().decode(decrypted);
  } catch {
    return '';
  }
}

function verifyPassword(input: string): boolean {
  return input === CORRECT_PASSWORD;
}

export const DEFAULT_API_SETTINGS: APISettings = {
  temperature: 0.7,
  top_p: 0.9,
  top_k: 50,
  max_tokens: 4096,
  presence_penalty: 0,
  frequency_penalty: 0,
  repetition_penalty: 1,
  min_p: 0,
  seed: null,
  n: 1,
  logprobs: 0,
  echo: false,
  reasoning_enabled: false,
  reasoning_effort: 'medium',
  response_format: 'text',
  stop: [],
  safety_model: '',
};

export const AVAILABLE_MODELS: AIModel[] = [
  {
    id: 'Qwen/Qwen3.5-9B',
    name: 'Qwen 3.5 9B',
    provider: 'Qwen',
    providerLogo: 'Q',
    capabilities: ['Chat', 'JSON Mode', 'Tool Calling'],
    paramCount: '9B',
    serverless: true,
    inputPrice: 0.30,
    outputPrice: 0.80,
    description: 'Fast and efficient general purpose model',
    maxTokens: 8192,
    supportsVision: false,
    supportsThinking: false,
    contextLength: 32768,
  },
  {
    id: 'meta-llama/Llama-4-Maverick-17B-128E',
    name: 'Llama 4 Maverick',
    provider: 'Meta',
    providerLogo: 'L',
    capabilities: ['Chat', 'Multi-Modal', 'Tool Calling'],
    paramCount: '400B',
    serverless: true,
    inputPrice: 0.50,
    outputPrice: 2.00,
    description: 'Efficient open source multimodal model',
    maxTokens: 8192,
    supportsVision: true,
    supportsThinking: false,
    contextLength: 256000,
  },
  {
    id: 'deepseek-ai/DeepSeek-V3.1',
    name: 'DeepSeek V3.1',
    provider: 'DeepSeek',
    providerLogo: 'D',
    capabilities: ['Chat', 'Coding', 'JSON Mode', 'Tool Calling'],
    paramCount: '671B',
    serverless: true,
    inputPrice: 1.25,
    outputPrice: 3.50,
    description: 'General purpose with strong coding capabilities',
    maxTokens: 8192,
    supportsVision: false,
    supportsThinking: false,
    contextLength: 64000,
  },
  {
    id: 'Qwen/QwQ-32B',
    name: 'QwQ 32B',
    provider: 'Qwen',
    providerLogo: 'Q',
    capabilities: ['Chat', 'Reasoning', 'JSON Mode'],
    paramCount: '32B',
    serverless: true,
    inputPrice: 0.80,
    outputPrice: 2.40,
    description: 'Open reasoning model with Chain of Thought',
    maxTokens: 16384,
    supportsVision: false,
    supportsThinking: true,
    contextLength: 32768,
  },
  {
    id: 'mistralai/Mistral-Small-3.1-24B-Instruct-2503',
    name: 'Mistral Small 3.1',
    provider: 'Mistral',
    providerLogo: 'M',
    capabilities: ['Chat', 'Multi-Modal', 'Tool Calling'],
    paramCount: '24B',
    serverless: true,
    inputPrice: 0.40,
    outputPrice: 1.20,
    description: 'Compact and efficient multilingual model',
    maxTokens: 32768,
    supportsVision: true,
    supportsThinking: false,
    contextLength: 128000,
  },
  {
    id: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    name: 'Llama 3.3 70B Turbo',
    provider: 'Meta',
    providerLogo: 'L',
    capabilities: ['Chat', 'JSON Mode', 'Tool Calling'],
    paramCount: '70B',
    serverless: true,
    inputPrice: 0.70,
    outputPrice: 2.50,
    description: 'High performance instruction-tuned model',
    maxTokens: 131072,
    supportsVision: false,
    supportsThinking: false,
    contextLength: 128000,
  },
  {
    id: 'microsoft/Phi-4-multimodal-instruct',
    name: 'Phi-4 Multimodal',
    provider: 'Microsoft',
    providerLogo: 'P',
    capabilities: ['Chat', 'Multi-Modal', 'JSON Mode'],
    paramCount: '5.6B',
    serverless: true,
    inputPrice: 0.20,
    outputPrice: 0.60,
    description: 'Small but powerful multimodal model',
    maxTokens: 32768,
    supportsVision: true,
    supportsThinking: false,
    contextLength: 128000,
  },
  {
    id: 'databricks/dbrx-instruct',
    name: 'DBRX Instruct',
    provider: 'Databricks',
    providerLogo: 'B',
    capabilities: ['Chat', 'Coding', 'JSON Mode'],
    paramCount: '132B',
    serverless: true,
    inputPrice: 1.00,
    outputPrice: 3.00,
    description: 'Mixture-of-experts general purpose model',
    maxTokens: 32768,
    supportsVision: false,
    supportsThinking: false,
    contextLength: 32768,
  },
];

export const DEFAULT_AGENTS: Agent[] = [
  {
    id: 'default',
    name: 'General Assistant',
    avatar: 'A',
    description: 'General purpose AI assistant',
    systemPrompt: 'You are a helpful AI assistant. Provide accurate, concise responses.',
    model: 'Qwen/Qwen3.5-9B',
    temperature: 0.7,
  },
  {
    id: 'coder',
    name: 'Code Expert',
    avatar: 'C',
    description: 'Expert programmer and debugger',
    systemPrompt: 'You are an expert programmer. Write clean, optimized, bug-free code. Always provide complete implementations.',
    model: 'deepseek-ai/DeepSeek-V3.1',
    temperature: 0.3,
  },
  {
    id: 'researcher',
    name: 'Research Analyst',
    avatar: 'R',
    description: 'Deep research and analysis',
    systemPrompt: 'You are a research analyst. Provide thorough, fact-based analysis with sources when possible.',
    model: 'Qwen/QwQ-32B',
    temperature: 0.5,
  },
  {
    id: 'writer',
    name: 'Technical Writer',
    avatar: 'W',
    description: 'Clear technical documentation',
    systemPrompt: 'You are a technical writer. Produce clear, structured documentation. Be direct and precise.',
    model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    temperature: 0.6,
  },
];

interface AppState {
  // Auth
  isAuthenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;

  // Theme
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;

  // Models
  models: AIModel[];
  selectedModel: string;
  setSelectedModel: (model: string) => void;

  // Conversations
  conversations: Conversation[];
  currentConversationId: string | null;
  createConversation: () => string;
  setCurrentConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => void;
  deleteConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  clearConversations: () => void;

  // Agents
  agents: Agent[];
  selectedAgent: string | null;
  setSelectedAgent: (agentId: string | null) => void;

  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  showThinking: boolean;
  setShowThinking: (show: boolean) => void;
  isTyping: boolean;
  setIsTyping: (typing: boolean) => void;

  // Attachments
  attachments: Attachment[];
  addAttachment: (attachment: Attachment) => void;
  removeAttachment: (id: string) => void;
  clearExpiredAttachments: () => void;

  // Settings
  apiKey: string;
  setApiKey: (key: string) => void;
  streamResponse: boolean;
  setStreamResponse: (stream: boolean) => void;
  apiSettings: APISettings;
  setApiSettings: (settings: Partial<APISettings>) => void;
  resetApiSettings: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      isAuthenticated: false,
      login: (password: string) => {
        const valid = verifyPassword(password);
        if (valid) {
          set({ isAuthenticated: true });
          return true;
        }
        return false;
      },
      logout: () => set({ isAuthenticated: false, currentConversationId: null }),

      // Theme
      theme: 'dark',
      setTheme: (theme: Theme) => {
        set({ theme });
        const root = document.documentElement;
        if (theme === 'dark') {
          root.classList.remove('light');
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
          root.classList.add('light');
        }
      },
      toggleTheme: () => {
        const current = get().theme;
        const next = current === 'dark' ? 'light' : 'dark';
        get().setTheme(next);
      },

      // Models
      models: AVAILABLE_MODELS,
      selectedModel: 'Qwen/Qwen3.5-9B',
      setSelectedModel: (model: string) => set({ selectedModel: model }),

      // Conversations
      conversations: [],
      currentConversationId: null,
      createConversation: () => {
        const id = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newConversation: Conversation = {
          id,
          title: 'New Chat',
          messages: [],
          model: get().selectedModel,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({
          conversations: [newConversation, ...state.conversations],
          currentConversationId: id,
        }));
        return id;
      },
      setCurrentConversation: (id: string) => set({ currentConversationId: id }),
      addMessage: (conversationId: string, message: Message) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  messages: [...conv.messages, message],
                  updatedAt: Date.now(),
                  title:
                    conv.messages.length === 0 && message.role === 'user'
                      ? message.content.slice(0, 50) + (message.content.length > 50 ? '...' : '')
                      : conv.title,
                }
              : conv
          ),
        }));
      },
      updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  messages: conv.messages.map((msg) =>
                    msg.id === messageId ? { ...msg, ...updates } : msg
                  ),
                  updatedAt: Date.now(),
                }
              : conv
          ),
        }));
      },
      deleteConversation: (id: string) => {
        set((state) => {
          const newConversations = state.conversations.filter((c) => c.id !== id);
          return {
            conversations: newConversations,
            currentConversationId:
              state.currentConversationId === id
                ? newConversations.length > 0
                  ? newConversations[0].id
                  : null
                : state.currentConversationId,
          };
        });
      },
      renameConversation: (id: string, title: string) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === id ? { ...conv, title } : conv
          ),
        }));
      },
      clearConversations: () => set({ conversations: [], currentConversationId: null }),

      // Agents
      agents: DEFAULT_AGENTS,
      selectedAgent: null,
      setSelectedAgent: (agentId: string | null) => set({ selectedAgent: agentId }),

      // UI State
      sidebarOpen: true,
      setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
      showThinking: true,
      setShowThinking: (show: boolean) => set({ showThinking: show }),
      isTyping: false,
      setIsTyping: (typing: boolean) => set({ isTyping: typing }),

      // Attachments
      attachments: [],
      addAttachment: (attachment: Attachment) =>
        set((state) => ({ attachments: [...state.attachments, attachment] })),
      removeAttachment: (id: string) =>
        set((state) => ({ attachments: state.attachments.filter((a) => a.id !== id) })),
      clearExpiredAttachments: () =>
        set((state) => ({
          attachments: state.attachments.filter((a) => a.expiresAt > Date.now()),
        })),

      // Settings
      apiKey: '',
      setApiKey: (key: string) => set({ apiKey: simpleEncrypt(key.trim()) }),
      streamResponse: true,
      setStreamResponse: (stream: boolean) => set({ streamResponse: stream }),
      apiSettings: { ...DEFAULT_API_SETTINGS },
      setApiSettings: (settings: Partial<APISettings>) =>
        set((state) => ({
          apiSettings: { ...state.apiSettings, ...settings },
        })),
      resetApiSettings: () => set({ apiSettings: { ...DEFAULT_API_SETTINGS } }),
    }),
    {
      name: '0111-store-v2',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        conversations: state.conversations,
        selectedModel: state.selectedModel,
        selectedAgent: state.selectedAgent,
        apiKey: state.apiKey,
        streamResponse: state.streamResponse,
        showThinking: state.showThinking,
        sidebarOpen: state.sidebarOpen,
        theme: state.theme,
        apiSettings: state.apiSettings,
      }),
    }
  )
);

// Helper to decrypt API key for use
export function getDecryptedApiKey(encryptedKey: string): string {
  return simpleDecrypt(encryptedKey);
}
