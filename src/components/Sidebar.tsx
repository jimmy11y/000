import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/button';
import {
  Plus,
  MessageSquare,
  Trash2,
  Edit2,
  PanelLeftClose,
  LogOut,
  X,
} from 'lucide-react';

interface SidebarProps {
  onClose: () => void;
  isMobile: boolean;
}

export default function Sidebar({ onClose, isMobile }: SidebarProps) {
  const {
    conversations,
    currentConversationId,
    createConversation,
    setCurrentConversation,
    deleteConversation,
    renameConversation,
    logout,
    selectedModel,
    models,
    theme,
  } = useAppStore();

  const currentModel = models.find((m) => m.id === selectedModel);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const isDark = theme === 'dark';

  return (
    <div className="h-full flex flex-col">
      {/* Top Bar */}
      <div
        className={`flex items-center justify-between p-3 border-b transition-colors duration-300 ${
          isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'
        }`}
      >
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <div
              className={`w-6 h-6 flex items-center justify-center text-[10px] font-bold transition-colors duration-300 ${
                isDark ? 'bg-white text-black' : 'bg-[#111] text-white'
              }`}
            >
              01
            </div>
            <div
              className={`w-6 h-6 border flex items-center justify-center text-[10px] font-bold transition-colors duration-300 ${
                isDark ? 'border-white/20 text-white' : 'border-black/20 text-[#111]'
              }`}
            >
              11
            </div>
          </div>
          <span
            className={`text-xs tracking-wider transition-colors duration-300 ${
              isDark ? 'text-white/60' : 'text-black/60'
            }`}
          >
            0111
          </span>
        </div>
        <div className="flex items-center gap-1">
          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className={`h-7 w-7 transition-colors duration-300 ${
                isDark
                  ? 'text-white/40 hover:text-white hover:bg-white/[0.06]'
                  : 'text-black/40 hover:text-black hover:bg-black/[0.06]'
              }`}
              onClick={onClose}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className={`h-7 w-7 transition-colors duration-300 ${
              isDark
                ? 'text-white/40 hover:text-white hover:bg-white/[0.06]'
                : 'text-black/40 hover:text-black hover:bg-black/[0.06]'
            }`}
            onClick={onClose}
          >
            <PanelLeftClose className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <Button
          onClick={() => {
            createConversation();
            if (isMobile) onClose();
          }}
          className={`w-full h-9 border rounded-none text-xs tracking-wide font-normal transition-colors duration-300 ${
            isDark
              ? 'bg-white/[0.06] hover:bg-white/[0.10] text-white/70 hover:text-white border-white/[0.08]'
              : 'bg-black/[0.06] hover:bg-black/[0.10] text-black/70 hover:text-black border-black/[0.08]'
          }`}
        >
          <Plus className="w-3.5 h-3.5 mr-2" />
          New Chat
        </Button>
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto min-h-0 px-2">
        {conversations.length === 0 ? (
          <div className="text-center py-8">
            <p className={`text-xs transition-colors duration-300 ${isDark ? 'text-white/20' : 'text-black/20'}`}>
              No conversations yet
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={`group flex items-center gap-2 px-2 py-2 cursor-pointer transition-colors ${
                  conv.id === currentConversationId
                    ? isDark
                      ? 'bg-white/[0.06]'
                      : 'bg-black/[0.06]'
                    : isDark
                      ? 'hover:bg-white/[0.03]'
                      : 'hover:bg-black/[0.03]'
                }`}
                onClick={() => {
                  setCurrentConversation(conv.id);
                  if (isMobile) onClose();
                }}
              >
                <MessageSquare
                  className={`w-3.5 h-3.5 flex-shrink-0 transition-colors duration-300 ${
                    isDark ? 'text-white/30' : 'text-black/30'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  {editingId === conv.id ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={() => {
                        if (editTitle.trim()) {
                          renameConversation(conv.id, editTitle.trim());
                        }
                        setEditingId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (editTitle.trim()) {
                            renameConversation(conv.id, editTitle.trim());
                          }
                          setEditingId(null);
                        }
                        if (e.key === 'Escape') {
                          setEditingId(null);
                        }
                      }}
                      autoFocus
                      className={`w-full bg-transparent text-xs outline-none border-none p-0 transition-colors duration-300 ${
                        isDark ? 'text-white/70' : 'text-black/70'
                      }`}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <p
                      className={`text-xs truncate transition-colors duration-300 ${
                        isDark ? 'text-white/50' : 'text-black/50'
                      }`}
                    >
                      {conv.title}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(conv.id);
                      setEditTitle(conv.title);
                    }}
                    className={`p-1 transition-colors duration-300 ${
                      isDark ? 'text-white/30 hover:text-white/60' : 'text-black/30 hover:text-black/60'
                    }`}
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(conv.id);
                    }}
                    className="p-1 text-red-400/60 hover:text-red-500/80"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className={`border-t p-3 space-y-3 transition-colors duration-300 ${
          isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'
        }`}
      >
        {/* Current Model */}
        <div className="flex items-center justify-between">
          <span
            className={`text-[10px] tracking-wider uppercase transition-colors duration-300 ${
              isDark ? 'text-white/30' : 'text-black/30'
            }`}
          >
            Active Model
          </span>
          <span
            className={`text-[10px] transition-colors duration-300 ${
              isDark ? 'text-white/50' : 'text-black/50'
            }`}
          >
            {currentModel?.name || 'Unknown'}
          </span>
        </div>

        {/* Logout */}
        <Button
          onClick={logout}
          variant="ghost"
          className={`w-full h-8 text-xs tracking-wide transition-colors duration-300 ${
            isDark
              ? 'text-white/30 hover:text-white/60 hover:bg-white/[0.04]'
              : 'text-black/30 hover:text-black/60 hover:bg-black/[0.04]'
          }`}
        >
          <LogOut className="w-3.5 h-3.5 mr-2" />
          Exit
        </Button>
      </div>
    </div>
  );
}
