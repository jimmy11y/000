import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/button';
import {
  PanelLeft,
  Bot,
  Square,
  Settings,
  ChevronDown,
  Sun,
  Moon,
} from 'lucide-react';
import ModelSelector from './ModelSelector';
import SettingsModal from './SettingsModal';

interface ChatHeaderProps {
  onToggleSidebar: () => void;
  onOpenAgentPopup: () => void;
  isGenerating: boolean;
  onStopGeneration: () => void;
  sidebarOpen: boolean;
}

export default function ChatHeader({
  onToggleSidebar,
  onOpenAgentPopup,
  isGenerating,
  onStopGeneration,
  sidebarOpen,
}: ChatHeaderProps) {
  const { selectedAgent, agents, selectedModel, models, theme, toggleTheme } = useAppStore();
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const currentAgent = agents.find((a) => a.id === selectedAgent);
  const currentModel = models.find((m) => m.id === selectedModel);
  const isDark = theme === 'dark';

  return (
    <div className="relative flex-shrink-0">
      <div
        className={`h-14 border-b flex items-center justify-between px-3 sm:px-4 transition-colors duration-300 ${
          isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'
        }`}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {!sidebarOpen && (
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 flex-shrink-0 transition-colors duration-300 ${
                isDark
                  ? 'text-white/40 hover:text-white hover:bg-white/[0.06]'
                  : 'text-black/40 hover:text-black hover:bg-black/[0.06]'
              }`}
              onClick={onToggleSidebar}
            >
              <PanelLeft className="w-4 h-4" />
            </Button>
          )}

          {/* Model Selector Toggle */}
          <button
            onClick={() => setShowModelSelector(!showModelSelector)}
            className={`flex items-center gap-2 px-2 sm:px-3 py-1.5 border transition-colors flex-shrink-0 min-w-0 ${
              isDark
                ? 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08]'
                : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.08]'
            }`}
          >
            <span
              className={`text-xs tracking-wide truncate transition-colors duration-300 ${
                isDark ? 'text-white/60' : 'text-black/60'
              }`}
            >
              {currentModel?.name || 'Select Model'}
            </span>
            <ChevronDown
              className={`w-3 h-3 flex-shrink-0 transition-colors duration-300 ${
                isDark ? 'text-white/30' : 'text-black/30'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Agent Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onOpenAgentPopup}
            className={`h-8 text-xs tracking-wide gap-2 hidden sm:flex transition-colors duration-300 ${
              isDark
                ? 'text-white/40 hover:text-white hover:bg-white/[0.06]'
                : 'text-black/40 hover:text-black hover:bg-black/[0.06]'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            {currentAgent ? currentAgent.name : 'Agent'}
          </Button>

          {/* Mobile Agent Button (icon only) */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenAgentPopup}
            className={`h-8 w-8 sm:hidden transition-colors duration-300 ${
              isDark
                ? 'text-white/40 hover:text-white hover:bg-white/[0.06]'
                : 'text-black/40 hover:text-black hover:bg-black/[0.06]'
            }`}
          >
            <Bot className="w-4 h-4" />
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className={`h-8 w-8 transition-colors duration-300 ${
              isDark
                ? 'text-white/30 hover:text-white hover:bg-white/[0.06]'
                : 'text-black/30 hover:text-black hover:bg-black/[0.06]'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {/* Settings Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(true)}
            className={`h-8 w-8 transition-colors duration-300 ${
              isDark
                ? 'text-white/30 hover:text-white hover:bg-white/[0.06]'
                : 'text-black/30 hover:text-black hover:bg-black/[0.06]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </Button>

          {/* Stop Button */}
          {isGenerating && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onStopGeneration}
              className="h-8 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs tracking-wide gap-2"
            >
              <Square className="w-3 h-3" />
              <span className="hidden sm:inline">Stop</span>
            </Button>
          )}
        </div>
      </div>

      {/* Model Selector Dropdown */}
      {showModelSelector && (
        <ModelSelector onClose={() => setShowModelSelector(false)} />
      )}

      {/* Settings Modal */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
}
