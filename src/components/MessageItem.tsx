import { useState } from 'react';
import type { Message, AIModel } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { ChevronDown, ChevronUp, Clock, AlertCircle } from 'lucide-react';

interface MessageItemProps {
  message: Message;
  showThinking: boolean;
  model?: AIModel;
}

export default function MessageItem({ message, model }: MessageItemProps) {
  const [expandedReasoning, setExpandedReasoning] = useState(true);
  const { showThinking: globalShowThinking, theme } = useAppStore();

  const isUser = message.role === 'user';
  const hasReasoning = message.reasoning && message.reasoning.length > 0;
  const shouldShowThinking = globalShowThinking && hasReasoning;
  const isDark = theme === 'dark';

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatContent = (content: string) => {
    return content
      .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-black/30 border border-white/[0.08] p-3 overflow-x-auto text-xs my-2 rounded"><code>$2</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 text-xs rounded">$1</code>')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em class="italic">$1</em>')
      .replace(/\n/g, '<br />');
  };

  const textPrimary = isDark ? 'text-white/80' : 'text-black/80';
  const textSecondary = isDark ? 'text-white/50' : 'text-black/50';
  const textMuted = isDark ? 'text-white/30' : 'text-black/30';
  const textCodeBg = isDark ? 'bg-white/[0.08]' : 'bg-black/[0.08]';

  return (
    <div className={`py-3 sm:py-4 ${isUser ? '' : isDark ? 'border-b border-white/[0.04]' : 'border-b border-black/[0.04]'}`}>
      {/* Message Header */}
      <div className="flex items-center gap-2 mb-2">
        <div
          className={`w-6 h-6 flex items-center justify-center text-[10px] font-bold flex-shrink-0 transition-colors duration-300 ${
            isUser
              ? isDark
                ? 'bg-white/10 text-white/70'
                : 'bg-black/10 text-black/70'
              : isDark
                ? 'bg-white text-black'
                : 'bg-[#111] text-white'
          }`}
        >
          {isUser ? 'U' : model?.providerLogo || 'A'}
        </div>
        <span className={`text-xs tracking-wide transition-colors duration-300 ${textSecondary}`}>
          {isUser ? 'You' : model?.name || 'Assistant'}
        </span>
        <span className={`text-[10px] transition-colors duration-300 ${textMuted}`}>{formatTime(message.timestamp)}</span>
        {message.status === 'error' && (
          <span className="flex items-center gap-1 text-red-400/60 text-[10px]">
            <AlertCircle className="w-3 h-3" />
            Error
          </span>
        )}
      </div>

      {/* User Attachments */}
      {isUser && message.attachments && message.attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {message.attachments.map((att) => (
            <div
              key={att.id}
              className={`flex items-center gap-2 px-3 py-1.5 border text-xs transition-colors duration-300 ${
                isDark
                  ? 'bg-white/[0.04] border-white/[0.08] text-white/50'
                  : 'bg-black/[0.04] border-black/[0.08] text-black/50'
              }`}
            >
              <span className="truncate max-w-[200px]">{att.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Reasoning / Thinking Process */}
      {shouldShowThinking && (
        <div className="mb-3">
          <button
            onClick={() => setExpandedReasoning(!expandedReasoning)}
            className={`flex items-center gap-2 text-[10px] tracking-wider uppercase mb-2 transition-colors duration-300 ${
              isDark ? 'text-white/30 hover:text-white/50' : 'text-black/30 hover:text-black/50'
            }`}
          >
            {expandedReasoning ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            <span>Thinking Process</span>
            {message.thinkingTime && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {(message.thinkingTime / 1000).toFixed(1)}s
              </span>
            )}
          </button>
          {expandedReasoning && (
            <div
              className={`border p-3 text-xs leading-relaxed transition-colors duration-300 ${
                isDark
                  ? 'bg-amber-500/[0.03] border-amber-500/10 text-white/40'
                  : 'bg-amber-500/[0.05] border-amber-500/20 text-black/50'
              }`}
            >
              <pre className="whitespace-pre-wrap font-mono text-[11px]">{message.reasoning}</pre>
            </div>
          )}
        </div>
      )}

      {/* Message Content */}
      <div
        className={`text-sm leading-relaxed transition-colors duration-300 ${isUser ? textPrimary : textSecondary}`}
        dangerouslySetInnerHTML={{
          __html: formatContent(message.content).replace(
            /<code class="px-1 py-0.5 text-xs rounded">/g,
            `<code class="px-1 py-0.5 text-xs rounded ${textCodeBg}">`
          ),
        }}
      />

      {/* Streaming indicator */}
      {message.status === 'streaming' && !message.content && !message.reasoning && (
        <div className="flex items-center gap-2 mt-2">
          <div className="flex gap-1">
            <div className={`w-1.5 h-1.5 animate-pulse transition-colors duration-300 ${isDark ? 'bg-white/30' : 'bg-black/30'}`} />
            <div className={`w-1.5 h-1.5 animate-pulse delay-75 transition-colors duration-300 ${isDark ? 'bg-white/30' : 'bg-black/30'}`} />
            <div className={`w-1.5 h-1.5 animate-pulse delay-150 transition-colors duration-300 ${isDark ? 'bg-white/30' : 'bg-black/30'}`} />
          </div>
          <span className={`text-[10px] tracking-wider transition-colors duration-300 ${textMuted}`}>Processing</span>
        </div>
      )}
    </div>
  );
}
