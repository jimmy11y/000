import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { X, Server, DollarSign, Brain, Eye, Search } from 'lucide-react';
import type { AIModel } from '@/types';

interface ModelSelectorProps {
  onClose: () => void;
}

export default function ModelSelector({ onClose }: ModelSelectorProps) {
  const { models, selectedModel, setSelectedModel, theme } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const isDark = theme === 'dark';

  const filteredModels = models.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.capabilities.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSelect = (modelId: string) => {
    setSelectedModel(modelId);
    onClose();
  };

  return (
    <div
      className={`absolute top-14 left-0 right-0 z-50 border-b shadow-2xl transition-colors duration-300 ${
        isDark
          ? 'bg-[#111111] border-white/[0.08]'
          : 'bg-white border-black/[0.08]'
      }`}
    >
      <div className="max-w-3xl mx-auto p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-sm tracking-wide transition-colors duration-300 ${isDark ? 'text-white/70' : 'text-black/70'}`}>
            Select Model
          </h3>
          <button
            onClick={onClose}
            className={`p-1 transition-colors duration-300 ${isDark ? 'text-white/30 hover:text-white/60' : 'text-black/30 hover:text-black/60'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className={`relative mb-4`}>
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-300 ${isDark ? 'text-white/20' : 'text-black/20'}`} />
          <input
            type="text"
            placeholder="Search models..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full h-9 pl-10 pr-4 border text-sm transition-colors duration-300 outline-none ${
              isDark
                ? 'bg-white/[0.04] border-white/[0.08] text-white placeholder:text-white/20 focus:border-white/30'
                : 'bg-black/[0.04] border-black/[0.08] text-black placeholder:text-black/20 focus:border-black/30'
            }`}
          />
        </div>

        {/* Model List - Scrollable */}
        <div className="max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid gap-3">
            {filteredModels.map((model) => (
              <ModelCard
                key={model.id}
                model={model}
                isSelected={model.id === selectedModel}
                onSelect={() => handleSelect(model.id)}
              />
            ))}
            {filteredModels.length === 0 && (
              <p className={`text-center py-8 text-sm transition-colors duration-300 ${isDark ? 'text-white/30' : 'text-black/30'}`}>
                No models found
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ModelCard({
  model,
  isSelected,
  onSelect,
}: {
  model: AIModel;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { theme } = useAppStore();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-3 sm:p-4 border transition-all duration-200 ${
        isSelected
          ? isDark
            ? 'border-white/20 bg-white/[0.06]'
            : 'border-black/20 bg-black/[0.06]'
          : isDark
            ? 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.10]'
            : 'border-black/[0.06] bg-black/[0.02] hover:bg-black/[0.04] hover:border-black/[0.10]'
      }`}
    >
      <div className="flex items-start justify-between mb-2 sm:mb-3">
        <div>
          <h4 className={`text-sm font-medium mb-1 transition-colors duration-300 ${isDark ? 'text-white/80' : 'text-black/80'}`}>
            {model.name}
          </h4>
          <div className="flex items-center gap-2">
            <div
              className={`w-5 h-5 border flex items-center justify-center text-[9px] font-bold transition-colors duration-300 ${
                isDark ? 'border-white/20 text-white/50' : 'border-black/20 text-black/50'
              }`}
            >
              {model.providerLogo}
            </div>
            <span className={`text-xs transition-colors duration-300 ${isDark ? 'text-white/40' : 'text-black/40'}`}>
              {model.provider}
            </span>
          </div>
        </div>
        {isSelected && (
          <div className={`w-2 h-2 flex-shrink-0 transition-colors duration-300 ${isDark ? 'bg-white/60' : 'bg-black/60'}`} />
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-2 sm:mb-3">
        {model.capabilities.map((cap) => (
          <span
            key={cap}
            className={`px-2 py-0.5 border text-[10px] tracking-wider transition-colors duration-300 ${
              isDark
                ? 'bg-white/[0.04] border-white/[0.06] text-white/40'
                : 'bg-black/[0.04] border-black/[0.06] text-black/40'
            }`}
          >
            {cap}
          </span>
        ))}
      </div>

      <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] transition-colors duration-300 ${isDark ? 'text-white/30' : 'text-black/30'}`}>
        {model.paramCount && (
          <span className="flex items-center gap-1">
            <Brain className="w-3 h-3" />
            {model.paramCount}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Server className="w-3 h-3" />
          {model.serverless ? 'Serverless' : 'Dedicated'}
        </span>
        <span className="flex items-center gap-1">
          <DollarSign className="w-3 h-3" />
          ${model.inputPrice.toFixed(2)} / ${model.outputPrice.toFixed(2)}
        </span>
        {model.supportsVision && (
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            Vision
          </span>
        )}
      </div>
    </button>
  );
}
