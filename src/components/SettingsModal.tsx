import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { getDecryptedApiKey } from '@/store/useAppStore';
import { X, Key, Eye, EyeOff, Save, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface SettingsModalProps {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const {
    apiKey,
    setApiKey,
    streamResponse,
    setStreamResponse,
    showThinking,
    setShowThinking,
    apiSettings,
    setApiSettings,
    resetApiSettings,
    theme,
  } = useAppStore();

  const [localKey, setLocalKey] = useState(getDecryptedApiKey(apiKey));
  const [showKey, setShowKey] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'parameters'>('general');
  const isDark = theme === 'dark';

  const handleSave = () => {
    setApiKey(localKey.trim());
    onClose();
  };

  const textPrimary = isDark ? 'text-white/80' : 'text-black/80';
  const textSecondary = isDark ? 'text-white/50' : 'text-black/50';
  const textMuted = isDark ? 'text-white/30' : 'text-black/30';
  const bgSurface = isDark ? 'bg-[#111111]' : 'bg-white';
  const borderColor = isDark ? 'border-white/[0.08]' : 'border-black/[0.08]';
  const inputBg = isDark ? 'bg-white/[0.04]' : 'bg-black/[0.04]';
  const inputBorder = isDark ? 'border-white/[0.08]' : 'border-black/[0.08]';
  const inputText = isDark ? 'text-white' : 'text-black';
  const inputPlaceholder = isDark ? 'placeholder:text-white/20' : 'placeholder:text-black/20';

  const renderSlider = (
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    onChange: (val: number) => void,
    description?: string
  ) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className={`text-xs tracking-wider uppercase ${textSecondary}`}>{label}</label>
        <span className={`text-xs font-mono ${textMuted}`}>{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`w-full h-1 appearance-none cursor-pointer ${isDark ? 'bg-white/10' : 'bg-black/10'}`}
        style={{
          backgroundImage: `linear-gradient(to right, ${isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'} ${((value - min) / (max - min)) * 100}%, transparent ${((value - min) / (max - min)) * 100}%)`,
        }}
      />
      {description && <p className={`text-[10px] ${textMuted}`}>{description}</p>}
    </div>
  );

  const renderNumberInput = (
    label: string,
    value: number | null,
    onChange: (val: number | null) => void,
    placeholder?: string,
    min?: number,
    max?: number
  ) => (
    <div className="space-y-2">
      <label className={`text-xs tracking-wider uppercase ${textSecondary}`}>{label}</label>
      <Input
        type="number"
        value={value !== null ? value : ''}
        onChange={(e) => {
          const val = e.target.value;
          if (val === '') {
            onChange(null);
          } else {
            const num = parseInt(val, 10);
            if (!isNaN(num)) {
              if (min !== undefined && num < min) return;
              if (max !== undefined && num > max) return;
              onChange(num);
            }
          }
        }}
        placeholder={placeholder || ''}
        className={`h-9 ${inputBg} ${inputBorder} ${inputText} ${inputPlaceholder} focus:border-white/30 focus:ring-0 rounded-none text-sm`}
      />
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className={`w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border shadow-2xl transition-colors duration-300 ${bgSurface} ${borderColor}`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b flex-shrink-0 transition-colors duration-300 ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
          <h3 className={`text-sm tracking-wide ${textPrimary}`}>Settings</h3>
          <button onClick={onClose} className={`p-1 transition-colors duration-300 ${textMuted} hover:opacity-70`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className={`flex border-b flex-shrink-0 transition-colors duration-300 ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
          <button
            onClick={() => setActiveTab('general')}
            className={`px-4 py-2.5 text-xs tracking-wide transition-colors duration-300 ${
              activeTab === 'general'
                ? isDark
                  ? 'text-white border-b border-white'
                  : 'text-black border-b border-black'
                : textMuted
            }`}
          >
            General
          </button>
          <button
            onClick={() => setActiveTab('parameters')}
            className={`px-4 py-2.5 text-xs tracking-wide transition-colors duration-300 ${
              activeTab === 'parameters'
                ? isDark
                  ? 'text-white border-b border-white'
                  : 'text-black border-b border-black'
                : textMuted
            }`}
          >
            API Parameters
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              {/* API Key */}
              <div className="space-y-2">
                <label className={`text-xs tracking-wider uppercase ${textSecondary}`}>Together AI API Key</label>
                <div className="relative">
                  <Key className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${textMuted}`} />
                  <Input
                    type={showKey ? 'text' : 'password'}
                    value={localKey}
                    onChange={(e) => setLocalKey(e.target.value)}
                    placeholder="Enter API key..."
                    className={`h-10 pl-10 pr-10 ${inputBg} ${inputBorder} ${inputText} ${inputPlaceholder} focus:border-white/30 focus:ring-0 rounded-none text-sm`}
                  />
                  <button
                    onClick={() => setShowKey(!showKey)}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-300 ${textMuted} hover:opacity-70`}
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className={`text-[10px] ${textMuted}`}>
                  Get your key from{' '}
                  <a href="https://api.together.xyz" target="_blank" rel="noopener noreferrer" className={`underline transition-colors duration-300 ${isDark ? 'text-white/40 hover:text-white/60' : 'text-black/40 hover:text-black/60'}`}>
                    api.together.xyz
                  </a>
                </p>
              </div>

              {/* Options */}
              <div className="space-y-3">
                <label className={`text-xs tracking-wider uppercase block ${textSecondary}`}>Options</label>

                <div className="flex items-center justify-between py-2">
                  <span className={`text-sm ${textSecondary}`}>Stream Responses</span>
                  <button
                    onClick={() => setStreamResponse(!streamResponse)}
                    className={`w-10 h-5 transition-colors ${streamResponse ? (isDark ? 'bg-white/40' : 'bg-black/40') : isDark ? 'bg-white/10' : 'bg-black/10'}`}
                  >
                    <div
                      className={`w-3 h-3 transition-transform ${streamResponse ? 'translate-x-6' : 'translate-x-1'} ${isDark ? 'bg-white' : 'bg-[#111]'}`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className={`text-sm ${textSecondary}`}>Show Thinking Process</span>
                  <button
                    onClick={() => setShowThinking(!showThinking)}
                    className={`w-10 h-5 transition-colors ${showThinking ? (isDark ? 'bg-white/40' : 'bg-black/40') : isDark ? 'bg-white/10' : 'bg-black/10'}`}
                  >
                    <div
                      className={`w-3 h-3 transition-transform ${showThinking ? 'translate-x-6' : 'translate-x-1'} ${isDark ? 'bg-white' : 'bg-[#111]'}`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'parameters' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <label className={`text-xs tracking-wider uppercase ${textSecondary}`}>Generation Parameters</label>
                <button
                  onClick={resetApiSettings}
                  className={`flex items-center gap-1 text-[10px] tracking-wider transition-colors duration-300 ${isDark ? 'text-white/30 hover:text-white/50' : 'text-black/30 hover:text-black/50'}`}
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Defaults
                </button>
              </div>

              {/* Temperature */}
              {renderSlider(
                'Temperature',
                apiSettings.temperature,
                0,
                1,
                0.01,
                (val) => setApiSettings({ temperature: val }),
                'Controls randomness. Lower = more deterministic, higher = more creative.'
              )}

              {/* Top P */}
              {renderSlider(
                'Top P',
                apiSettings.top_p,
                0,
                1,
                0.01,
                (val) => setApiSettings({ top_p: val }),
                'Nucleus sampling. Lower = more focused on likely tokens.'
              )}

              {/* Max Tokens */}
              {renderNumberInput(
                'Max Tokens',
                apiSettings.max_tokens,
                (val) => setApiSettings({ max_tokens: val || 4096 }),
                'Maximum tokens to generate',
                1,
                131072
              )}

              {/* Top K */}
              {renderNumberInput(
                'Top K',
                apiSettings.top_k,
                (val) => setApiSettings({ top_k: val || 0 }),
                'Limit next token choices',
                0,
                1000
              )}

              {/* Presence Penalty */}
              {renderSlider(
                'Presence Penalty',
                apiSettings.presence_penalty,
                -2,
                2,
                0.1,
                (val) => setApiSettings({ presence_penalty: val }),
                'Positive values increase likelihood of talking about new topics.'
              )}

              {/* Frequency Penalty */}
              {renderSlider(
                'Frequency Penalty',
                apiSettings.frequency_penalty,
                -2,
                2,
                0.1,
                (val) => setApiSettings({ frequency_penalty: val }),
                'Positive values decrease likelihood of repeating tokens.'
              )}

              {/* Repetition Penalty */}
              {renderSlider(
                'Repetition Penalty',
                apiSettings.repetition_penalty,
                1,
                2,
                0.01,
                (val) => setApiSettings({ repetition_penalty: val }),
                'Higher values decrease repetition. Default = 1 (no penalty).'
              )}

              {/* Min P */}
              {renderSlider(
                'Min P',
                apiSettings.min_p,
                0,
                1,
                0.01,
                (val) => setApiSettings({ min_p: val }),
                'Alternative to top_p and top-k.'
              )}

              {/* Seed */}
              {renderNumberInput(
                'Seed',
                apiSettings.seed,
                (val) => setApiSettings({ seed: val }),
                'For reproducibility',
                0
              )}

              {/* N (completions) */}
              {renderNumberInput(
                'N (Completions)',
                apiSettings.n,
                (val) => setApiSettings({ n: val || 1 }),
                'Number of completions (1-128)',
                1,
                128
              )}

              {/* Logprobs */}
              {renderSlider(
                'Logprobs',
                apiSettings.logprobs,
                0,
                20,
                1,
                (val) => setApiSettings({ logprobs: val }),
                'Return log probabilities for top k tokens.'
              )}

              {/* Echo */}
              <div className="flex items-center justify-between py-2">
                <div>
                  <span className={`text-sm ${textSecondary}`}>Echo</span>
                  <p className={`text-[10px] ${textMuted}`}>Include prompt in response</p>
                </div>
                <button
                  onClick={() => setApiSettings({ echo: !apiSettings.echo })}
                  className={`w-10 h-5 transition-colors ${apiSettings.echo ? (isDark ? 'bg-white/40' : 'bg-black/40') : isDark ? 'bg-white/10' : 'bg-black/10'}`}
                >
                  <div
                    className={`w-3 h-3 transition-transform ${apiSettings.echo ? 'translate-x-6' : 'translate-x-1'} ${isDark ? 'bg-white' : 'bg-[#111]'}`}
                  />
                </button>
              </div>

              {/* Reasoning Enabled */}
              <div className="flex items-center justify-between py-2">
                <div>
                  <span className={`text-sm ${textSecondary}`}>Reasoning</span>
                  <p className={`text-[10px] ${textMuted}`}>Enable reasoning for supported models</p>
                </div>
                <button
                  onClick={() => setApiSettings({ reasoning_enabled: !apiSettings.reasoning_enabled })}
                  className={`w-10 h-5 transition-colors ${apiSettings.reasoning_enabled ? (isDark ? 'bg-white/40' : 'bg-black/40') : isDark ? 'bg-white/10' : 'bg-black/10'}`}
                >
                  <div
                    className={`w-3 h-3 transition-transform ${apiSettings.reasoning_enabled ? 'translate-x-6' : 'translate-x-1'} ${isDark ? 'bg-white' : 'bg-[#111]'}`}
                  />
                </button>
              </div>

              {/* Reasoning Effort */}
              <div className="space-y-2">
                <label className={`text-xs tracking-wider uppercase ${textSecondary}`}>Reasoning Effort</label>
                <select
                  value={apiSettings.reasoning_effort}
                  onChange={(e) => setApiSettings({ reasoning_effort: e.target.value as 'low' | 'medium' | 'high' })}
                  className={`w-full h-9 px-3 ${inputBg} ${inputBorder} ${inputText} text-sm outline-none transition-colors duration-300`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              {/* Response Format */}
              <div className="space-y-2">
                <label className={`text-xs tracking-wider uppercase ${textSecondary}`}>Response Format</label>
                <select
                  value={apiSettings.response_format}
                  onChange={(e) => setApiSettings({ response_format: e.target.value as 'text' | 'json_object' | 'json_schema' })}
                  className={`w-full h-9 px-3 ${inputBg} ${inputBorder} ${inputText} text-sm outline-none transition-colors duration-300`}
                >
                  <option value="text">Text</option>
                  <option value="json_object">JSON Object</option>
                  <option value="json_schema">JSON Schema</option>
                </select>
              </div>

              {/* Stop Sequences */}
              <div className="space-y-2">
                <label className={`text-xs tracking-wider uppercase ${textSecondary}`}>Stop Sequences</label>
                <div className="flex flex-wrap gap-2">
                  {apiSettings.stop.map((seq, i) => (
                    <span
                      key={i}
                      className={`inline-flex items-center gap-1 px-2 py-1 border text-xs transition-colors duration-300 ${
                        isDark
                          ? 'bg-white/[0.04] border-white/[0.08] text-white/50'
                          : 'bg-black/[0.04] border-black/[0.08] text-black/50'
                      }`}
                    >
                      {seq}
                      <button
                        onClick={() => setApiSettings({ stop: apiSettings.stop.filter((_, idx) => idx !== i) })}
                        className="hover:text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    placeholder="Add stop seq..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = (e.target as HTMLInputElement).value.trim();
                        if (val && !apiSettings.stop.includes(val)) {
                          setApiSettings({ stop: [...apiSettings.stop, val] });
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                    className={`h-7 px-2 border text-xs outline-none transition-colors duration-300 w-32 ${inputBg} ${inputBorder} ${inputText} ${inputPlaceholder}`}
                  />
                </div>
              </div>

              {/* Safety Model */}
              <div className="space-y-2">
                <label className={`text-xs tracking-wider uppercase ${textSecondary}`}>Safety Model</label>
                <Input
                  type="text"
                  value={apiSettings.safety_model}
                  onChange={(e) => setApiSettings({ safety_model: e.target.value })}
                  placeholder="e.g. safety_model_name"
                  className={`h-9 ${inputBg} ${inputBorder} ${inputText} ${inputPlaceholder} focus:ring-0 rounded-none text-sm`}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`p-4 border-t flex-shrink-0 transition-colors duration-300 ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
          <Button
            onClick={handleSave}
            className={`w-full h-10 rounded-none text-sm tracking-wide transition-colors duration-300 ${
              isDark ? 'bg-white text-black hover:bg-white/90' : 'bg-[#111] text-white hover:bg-[#111]/90'
            }`}
          >
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
