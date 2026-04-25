import { useRef, useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { Message, Attachment } from '@/types';
import { TogetherAIService } from '@/lib/together';
import Sidebar from './Sidebar';
import ChatHeader from './ChatHeader';
import MessageItem from './MessageItem';
import ChatInput from './ChatInput';
import AgentPopup from './AgentPopup';

export default function ChatInterface() {
  const {
    conversations,
    currentConversationId,
    createConversation,
    addMessage,
    updateMessage,
    selectedModel,
    models,
    apiKey,
    streamResponse,
    selectedAgent,
    agents,
    showThinking,
    sidebarOpen,
    setSidebarOpen,
    apiSettings,
    theme,
  } = useAppStore();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showAgentPopup, setShowAgentPopup] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const currentConversation = conversations.find((c) => c.id === currentConversationId);
  const currentModel = models.find((m) => m.id === selectedModel) || models[0];
  const currentAgent = agents.find((a) => a.id === selectedAgent);

  const isDark = theme === 'dark';

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentConversation?.messages]);

  useEffect(() => {
    if (!currentConversationId) {
      createConversation();
    }
  }, [currentConversationId, createConversation]);

  const handleSendMessage = useCallback(
    async (content: string, attachments: Attachment[] = []) => {
      if (!apiKey || !currentConversationId || !content.trim()) return;

      const userMessage: Message = {
        id: `msg_${Date.now()}_user`,
        role: 'user',
        content,
        timestamp: Date.now(),
        status: 'complete',
        attachments,
      };

      addMessage(currentConversationId, userMessage);

      const assistantMessageId = `msg_${Date.now()}_assistant`;
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
        status: 'streaming',
        model: currentModel.id,
      };

      addMessage(currentConversationId, assistantMessage);
      setIsGenerating(true);

      const service = new TogetherAIService(apiKey, apiSettings);
      const systemPrompt = currentAgent?.systemPrompt;
      const messagesForAPI: Message[] = [
        ...(currentConversation?.messages || []).slice(-20),
        userMessage,
      ];

      const thinkingStartTime = Date.now();

      if (streamResponse) {
        try {
          let fullContent = '';
          let fullReasoning = '';
          let hasReasoning = false;

          for await (const chunk of service.streamChatCompletion(
            messagesForAPI,
            currentModel,
            systemPrompt
          )) {
            if (chunk.error) {
              updateMessage(currentConversationId, assistantMessageId, {
                status: 'error',
                content: chunk.error,
              });
              break;
            }

            if (chunk.done) {
              updateMessage(currentConversationId, assistantMessageId, {
                status: 'complete',
                thinkingTime: hasReasoning ? Date.now() - thinkingStartTime : undefined,
              });
              break;
            }

            if (chunk.content) {
              fullContent += chunk.content;
              updateMessage(currentConversationId, assistantMessageId, {
                content: fullContent,
              });
            }

            if (chunk.reasoning) {
              hasReasoning = true;
              fullReasoning += chunk.reasoning;
              updateMessage(currentConversationId, assistantMessageId, {
                reasoning: fullReasoning,
              });
            }
          }
        } catch {
          updateMessage(currentConversationId, assistantMessageId, {
            status: 'error',
            content: 'Stream interrupted. Please try again.',
          });
        }
      } else {
        const result = await service.chatCompletion(
          messagesForAPI,
          currentModel,
          systemPrompt
        );

        if (result.error) {
          updateMessage(currentConversationId, assistantMessageId, {
            status: 'error',
            content: result.error,
          });
        } else {
          updateMessage(currentConversationId, assistantMessageId, {
            content: result.content,
            reasoning: result.reasoning,
            status: 'complete',
            thinkingTime: result.reasoning ? Date.now() - thinkingStartTime : undefined,
          });
        }
      }

      setIsGenerating(false);
    },
    [
      apiKey,
      currentConversationId,
      currentConversation?.messages,
      currentModel,
      currentAgent,
      streamResponse,
      apiSettings,
      addMessage,
      updateMessage,
    ]
  );

  const handleStopGeneration = useCallback(() => {
    setIsGenerating(false);
  }, []);

  return (
    <div
      className={`flex h-screen overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#0a0a0a] text-white' : 'bg-[#f5f5f5] text-[#111]'
      }`}
    >
      {/* Desktop Sidebar */}
      {sidebarOpen && (
        <div className="hidden lg:flex w-[260px] min-w-[260px] border-r flex-shrink-0 flex-col h-full transition-colors duration-300">
          <Sidebar onClose={() => setSidebarOpen(false)} isMobile={false} />
        </div>
      )}

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div
            className={`w-[280px] h-full border-r shadow-2xl transition-colors duration-300 ${
              isDark ? 'bg-[#0a0a0a] border-white/[0.06]' : 'bg-white border-black/[0.06]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar onClose={() => setMobileSidebarOpen(false)} isMobile={true} />
          </div>
          <div className="flex-1 bg-black/40 backdrop-blur-sm" />
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        <ChatHeader
          onToggleSidebar={() => {
            if (window.innerWidth < 1024) {
              setMobileSidebarOpen(true);
            } else {
              setSidebarOpen(!sidebarOpen);
            }
          }}
          onOpenAgentPopup={() => setShowAgentPopup(true)}
          isGenerating={isGenerating}
          onStopGeneration={handleStopGeneration}
          sidebarOpen={sidebarOpen}
        />

        <div className="flex-1 overflow-y-auto min-h-0">
          {currentConversation?.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center px-4 sm:px-6">
              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-3 mb-6">
                  <div
                    className={`w-12 h-12 flex items-center justify-center font-bold text-xl tracking-tighter transition-colors duration-300 ${
                      isDark ? 'bg-white text-black' : 'bg-[#111] text-white'
                    }`}
                  >
                    01
                  </div>
                  <div
                    className={`w-12 h-12 border flex items-center justify-center font-bold text-xl tracking-tighter transition-colors duration-300 ${
                      isDark ? 'border-white/20 text-white' : 'border-black/20 text-[#111]'
                    }`}
                  >
                    11
                  </div>
                </div>
                <h2
                  className={`text-xl font-medium mb-2 transition-colors duration-300 ${
                    isDark ? 'text-white/80' : 'text-black/80'
                  }`}
                >
                  How can I help you today?
                </h2>
                <p className={`text-sm transition-colors duration-300 ${isDark ? 'text-white/30' : 'text-black/30'}`}>
                  Select a model and start the conversation
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg px-2">
                {[
                  'Write optimized React code',
                  'Analyze this data structure',
                  'Debug this error pattern',
                  'Explain system architecture',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSendMessage(prompt)}
                    className={`p-4 text-left border transition-all duration-200 group ${
                      isDark
                        ? 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.12]'
                        : 'border-black/[0.06] bg-black/[0.02] hover:bg-black/[0.04] hover:border-black/[0.12]'
                    }`}
                  >
                    <p
                      className={`text-xs tracking-wide transition-colors duration-200 group-hover:text-opacity-70 ${
                        isDark ? 'text-white/50' : 'text-black/50'
                      }`}
                    >
                      {prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto py-4 sm:py-6 px-3 sm:px-4">
              {currentConversation?.messages.map((message) => (
                <MessageItem
                  key={message.id}
                  message={message}
                  showThinking={showThinking}
                  model={
                    message.role === 'assistant'
                      ? models.find((m) => m.id === message.model)
                      : undefined
                  }
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div
          className={`border-t px-3 sm:px-4 py-3 sm:py-4 transition-colors duration-300 ${
            isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'
          }`}
        >
          <div className="max-w-3xl mx-auto">
            <ChatInput onSend={handleSendMessage} disabled={isGenerating} />
          </div>
        </div>
      </div>

      {showAgentPopup && <AgentPopup onClose={() => setShowAgentPopup(false)} />}
    </div>
  );
}
