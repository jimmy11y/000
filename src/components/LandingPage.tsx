import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Lock, ArrowRight, Zap, Shield, Cpu } from 'lucide-react';

export default function LandingPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const login = useAppStore((state) => state.login);
  const theme = useAppStore((state) => state.theme);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim().length < 1) {
      setError('Enter access key');
      return;
    }
    const success = login(password);
    if (!success) {
      setError('Invalid access key');
    }
  };

  const isDark = theme === 'dark';

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#0a0a0a]' : 'bg-[#f5f5f5]'
      }`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Background grid */}
      <div className={`absolute inset-0 ${isDark ? 'opacity-[0.03]' : 'opacity-[0.04]'}`}>
        <div
          className="w-full h-full"
          style={{
            backgroundImage: isDark
              ? `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`
              : `linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Radial glow */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl transition-colors duration-300 ${
          isDark ? 'bg-white/[0.02]' : 'bg-black/[0.03]'
        }`}
      />

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Logo */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div
              className={`w-10 h-10 flex items-center justify-center font-bold text-lg tracking-tighter transition-colors duration-300 ${
                isDark ? 'bg-white text-black' : 'bg-[#111] text-white'
              }`}
            >
              01
            </div>
            <div
              className={`w-10 h-10 border flex items-center justify-center font-bold text-lg tracking-tighter transition-colors duration-300 ${
                isDark ? 'border-white/20 text-white' : 'border-black/20 text-[#111]'
              }`}
            >
              11
            </div>
          </div>
          <h1
            className={`text-2xl font-medium tracking-tight transition-colors duration-300 ${
              isDark ? 'text-white' : 'text-[#111]'
            }`}
          >
            0111
          </h1>
          <p
            className={`text-sm mt-2 tracking-wide transition-colors duration-300 ${
              isDark ? 'text-white/40' : 'text-black/40'
            }`}
          >
            Multi-Model AI Interface
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <Lock
              className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-300 ${
                isDark ? 'text-white/30' : 'text-black/30'
              }`}
            />
            <Input
              type="password"
              placeholder="Enter access key"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              className={`h-12 pl-11 pr-4 border rounded-none text-sm tracking-wide transition-colors duration-300 ${
                isDark
                  ? 'bg-white/[0.04] border-white/[0.08] text-white placeholder:text-white/25 focus:border-white/30'
                  : 'bg-black/[0.04] border-black/[0.08] text-[#111] placeholder:text-black/25 focus:border-black/30'
              } focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0`}
            />
          </div>
          {error && (
            <p className="text-red-400/80 text-xs tracking-wide">{error}</p>
          )}
          <Button
            type="submit"
            className={`w-full h-12 rounded-none font-medium text-sm tracking-wide transition-all duration-200 ${
              isDark
                ? 'bg-white text-black hover:bg-white/90'
                : 'bg-[#111] text-white hover:bg-[#111]/90'
            }`}
          >
            Access Interface
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </form>

        {/* Features */}
        <div className="mt-16 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div
              className={`w-8 h-8 mx-auto mb-2 border flex items-center justify-center transition-colors duration-300 ${
                isDark ? 'border-white/10' : 'border-black/10'
              }`}
            >
              <Cpu className={`w-4 h-4 transition-colors duration-300 ${isDark ? 'text-white/50' : 'text-black/50'}`} />
            </div>
            <p className={`text-[10px] tracking-wider uppercase transition-colors duration-300 ${isDark ? 'text-white/30' : 'text-black/30'}`}>
              8 Models
            </p>
          </div>
          <div className="text-center">
            <div
              className={`w-8 h-8 mx-auto mb-2 border flex items-center justify-center transition-colors duration-300 ${
                isDark ? 'border-white/10' : 'border-black/10'
              }`}
            >
              <Zap className={`w-4 h-4 transition-colors duration-300 ${isDark ? 'text-white/50' : 'text-black/50'}`} />
            </div>
            <p className={`text-[10px] tracking-wider uppercase transition-colors duration-300 ${isDark ? 'text-white/30' : 'text-black/30'}`}>
              Streaming
            </p>
          </div>
          <div className="text-center">
            <div
              className={`w-8 h-8 mx-auto mb-2 border flex items-center justify-center transition-colors duration-300 ${
                isDark ? 'border-white/10' : 'border-black/10'
              }`}
            >
              <Shield className={`w-4 h-4 transition-colors duration-300 ${isDark ? 'text-white/50' : 'text-black/50'}`} />
            </div>
            <p className={`text-[10px] tracking-wider uppercase transition-colors duration-300 ${isDark ? 'text-white/30' : 'text-black/30'}`}>
              Secure
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <p className={`text-[10px] tracking-widest uppercase transition-colors duration-300 ${isDark ? 'text-white/15' : 'text-black/15'}`}>
          Powered by Together AI
        </p>
      </div>
    </div>
  );
}
