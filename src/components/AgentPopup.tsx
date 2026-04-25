import { useAppStore } from '@/store/useAppStore';
import { X, Bot, Thermometer } from 'lucide-react';

interface AgentPopupProps {
  onClose: () => void;
}

export default function AgentPopup({ onClose }: AgentPopupProps) {
  const { agents, selectedAgent, setSelectedAgent, setSelectedModel, models, theme } = useAppStore();
  const isDark = theme === 'dark';

  const handleSelectAgent = (agentId: string | null) => {
    setSelectedAgent(agentId);
    if (agentId) {
      const agent = agents.find((a) => a.id === agentId);
      if (agent) {
        setSelectedModel(agent.model);
      }
    }
    onClose();
  };

  const textPrimary = isDark ? 'text-white/70' : 'text-black/70';
  const textSecondary = isDark ? 'text-white/50' : 'text-black/50';
  const textMuted = isDark ? 'text-white/30' : 'text-black/30';
  const bgSurface = isDark ? 'bg-[#111111]' : 'bg-white';
  const borderColor = isDark ? 'border-white/[0.08]' : 'border-black/[0.08]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className={`w-full max-w-lg border shadow-2xl transition-colors duration-300 ${bgSurface} ${borderColor}`}>
        <div className={`flex items-center justify-between p-4 border-b transition-colors duration-300 ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
          <div className="flex items-center gap-2">
            <Bot className={`w-4 h-4 transition-colors duration-300 ${textSecondary}`} />
            <h3 className={`text-sm tracking-wide ${textPrimary}`}>Select Agent</h3>
          </div>
          <button onClick={onClose} className={`p-1 transition-colors duration-300 ${textMuted} hover:opacity-70`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
          <button
            onClick={() => handleSelectAgent(null)}
            className={`w-full text-left p-4 border transition-all duration-200 ${
              selectedAgent === null
                ? isDark
                  ? 'border-white/20 bg-white/[0.06]'
                  : 'border-black/20 bg-black/[0.06]'
                : isDark
                  ? 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]'
                  : 'border-black/[0.06] bg-black/[0.02] hover:bg-black/[0.04]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 flex items-center justify-center text-xs font-bold transition-colors duration-300 ${
                  isDark ? 'bg-white/10 text-white/60' : 'bg-black/10 text-black/60'
                }`}
              >
                A
              </div>
              <div>
                <h4 className={`text-sm ${textPrimary}`}>Default Assistant</h4>
                <p className={`text-xs ${textMuted}`}>Use current model settings</p>
              </div>
            </div>
          </button>

          {agents.map((agent) => {
            const agentModel = models.find((m) => m.id === agent.model);
            return (
              <button
                key={agent.id}
                onClick={() => handleSelectAgent(agent.id)}
                className={`w-full text-left p-4 border transition-all duration-200 ${
                  selectedAgent === agent.id
                    ? isDark
                      ? 'border-white/20 bg-white/[0.06]'
                      : 'border-black/20 bg-black/[0.06]'
                    : isDark
                      ? 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]'
                      : 'border-black/[0.06] bg-black/[0.02] hover:bg-black/[0.04]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors duration-300 ${
                      isDark ? 'bg-white text-black' : 'bg-[#111] text-white'
                    }`}
                  >
                    {agent.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className={`text-sm ${textPrimary}`}>{agent.name}</h4>
                      <span className={`text-[10px] ${textMuted}`}>{agentModel?.name}</span>
                    </div>
                    <p className={`text-xs mb-2 ${textMuted}`}>{agent.description}</p>
                    <div className={`flex items-center gap-3 text-[10px] ${textMuted}`}>
                      <span className="flex items-center gap-1">
                        <Thermometer className="w-3 h-3" />
                        Temp: {agent.temperature}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
