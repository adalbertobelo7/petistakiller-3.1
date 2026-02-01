
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Header from './components/Header';
import { INITIAL_ARGUMENTS } from './constants';
import { NavigationMode } from './types';
import { shareToStories } from './utils/imageGenerator';
import { generateNewArgument } from './services/geminiService';

const App: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<NavigationMode>(NavigationMode.RANDOM);
  const [filter, setFilter] = useState('');
  const [favorites, setFavorites] = useState<number[]>(() => {
    const saved = localStorage.getItem('pkfav');
    return saved ? JSON.parse(saved) : [];
  });
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('pktheme') !== 'light';
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiArguments, setAiArguments] = useState<string[]>([]);
  
  const allArguments = useMemo(() => [...INITIAL_ARGUMENTS, ...aiArguments], [aiArguments]);

  const filteredIndices = useMemo(() => {
    if (!filter.trim()) return Array.from({ length: allArguments.length }, (_, i) => i);
    const search = filter.toLowerCase();
    return allArguments
      .map((text, i) => text.toLowerCase().includes(search) ? i : -1)
      .filter(i => i !== -1);
  }, [filter, allArguments]);

  useEffect(() => {
    if (isDark) {
      document.body.classList.remove('bg-[#f5f5f5]', 'text-[#222]');
      document.body.classList.add('bg-[#111]', 'text-white');
    } else {
      document.body.classList.remove('bg-[#111]', 'text-white');
      document.body.classList.add('bg-[#f5f5f5]', 'text-[#222]');
    }
    localStorage.setItem('pktheme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem('pkfav', JSON.stringify(favorites));
  }, [favorites]);

  const goToNext = useCallback(() => {
    if (filteredIndices.length === 0) return;
    
    if (mode === NavigationMode.RANDOM && !filter) {
      setIdx(Math.floor(Math.random() * allArguments.length));
    } else {
      const currentPos = filteredIndices.indexOf(idx);
      const nextIdx = filteredIndices[(currentPos + 1) % filteredIndices.length];
      setIdx(nextIdx);
    }
  }, [idx, mode, filter, filteredIndices, allArguments.length]);

  const goToPrev = useCallback(() => {
    if (filteredIndices.length === 0) return;

    if (mode === NavigationMode.RANDOM && !filter) {
      setIdx(Math.floor(Math.random() * allArguments.length));
    } else {
      const currentPos = filteredIndices.indexOf(idx);
      const nextIdx = filteredIndices[(currentPos - 1 + filteredIndices.length) % filteredIndices.length];
      setIdx(nextIdx);
    }
  }, [idx, mode, filter, filteredIndices, allArguments.length]);

  const toggleFavorite = () => {
    setFavorites(prev => 
      prev.includes(idx) ? prev.filter(f => f !== idx) : [...prev, idx]
    );
  };

  const handleAiGenerate = async () => {
    const topic = prompt("Sobre qual assunto você quer um argumento? (ex: Petrobras, STF, Impostos)");
    if (!topic) return;
    
    setIsGenerating(true);
    const newArg = await generateNewArgument(topic);
    setAiArguments(prev => [...prev, newArg]);
    setIsGenerating(false);
    
    setTimeout(() => {
      setIdx(allArguments.length - 1);
    }, 100);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(allArguments[idx]);
    alert("Copiado!");
  };

  const handleZap = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(allArguments[idx])}`);
  };

  const handleTweet = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(allArguments[idx])}`);
  };

  return (
    <div className="min-h-screen flex flex-col p-4 max-w-2xl mx-auto">
      <Header isDark={isDark} onToggleTheme={() => setIsDark(!isDark)} />

      <main className="flex-1 flex flex-col items-center justify-center space-y-6 mt-8">
        <div className="w-full space-y-4">
          <input 
            type="text" 
            placeholder="🔍 Filtrar por palavra-chave..." 
            className="w-full p-4 rounded-xl border-2 border-azul bg-white/10 dark:bg-black/40 focus:outline-none focus:ring-2 focus:ring-amarelo/50 transition-all text-inherit"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider opacity-70">
            <span>{idx + 1} / {allArguments.length} ARGUMENTOS</span>
            <span>❤️ {favorites.length} FAVORITOS</span>
          </div>
        </div>

        {/* Card de Argumento - Cores FIXAS para o texto conforme solicitado */}
        <div className="w-full bg-[#1a1a1a] border-2 border-azul rounded-2xl p-8 md:p-12 shadow-2xl relative min-h-[240px] flex items-center justify-center text-center group">
          <button 
            onClick={toggleFavorite}
            className="absolute top-4 right-4 text-2xl transition-transform hover:scale-125 z-10"
          >
            {favorites.includes(idx) ? '❤️' : '🤍'}
          </button>
          
          <p className="text-2xl md:text-3xl font-black leading-tight text-amarelo transition-all duration-300 drop-shadow-lg">
            {allArguments[idx] || "Nenhum argumento encontrado."}
          </p>
        </div>

        <div className="w-full flex flex-col gap-4">
          <div className="flex gap-2">
            <button onClick={goToPrev} className="flex-1 py-4 bg-azul text-white font-black rounded-xl hover:bg-verm transition-all shadow-md active:scale-95 uppercase tracking-tighter">
              ◀ Anterior
            </button>
            <button onClick={goToNext} className="flex-1 py-4 bg-azul text-white font-black rounded-xl hover:bg-verm transition-all shadow-md active:scale-95 uppercase tracking-tighter">
              Próximo ▶
            </button>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setMode(mode === NavigationMode.RANDOM ? NavigationMode.SEQUENTIAL : NavigationMode.RANDOM)}
              className="flex-1 py-3 border-2 border-azul rounded-xl hover:bg-azul/20 transition-all font-bold flex items-center justify-center gap-2 text-inherit"
            >
              {mode === NavigationMode.RANDOM ? '🔀 Aleatório' : '➡️ Sequencial'}
            </button>
            <button 
              onClick={handleAiGenerate}
              disabled={isGenerating}
              className={`flex-1 py-3 bg-amarelo text-black font-black rounded-xl hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-lg ${isGenerating ? 'opacity-50' : ''}`}
            >
              {isGenerating ? '⌛ Gerando...' : '✨ Criar com AI'}
            </button>
          </div>
        </div>

        <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-2 pt-4">
          <button onClick={handleCopy} className="p-3 border border-azul/40 rounded-lg hover:bg-azul hover:text-white transition-all text-xs font-bold uppercase">📋 Copiar</button>
          <button onClick={handleTweet} className="p-3 border border-azul/40 rounded-lg hover:bg-azul hover:text-white transition-all text-xs font-bold uppercase">🐦 Tweetar</button>
          <button onClick={handleZap} className="p-3 border border-azul/40 rounded-lg hover:bg-azul hover:text-white transition-all text-xs font-bold uppercase">📱 WhatsApp</button>
          <button 
            onClick={() => shareToStories(allArguments[idx], false)} 
            className="p-3 border-2 border-azul bg-azul text-white font-black rounded-lg hover:bg-verm hover:border-verm transition-all text-xs uppercase shadow-lg"
          >
            📲 Stories
          </button>
        </div>
      </main>

      <footer className="mt-auto py-8 text-center text-[10px] font-bold opacity-30 uppercase tracking-[0.2em]">
        PetistaKiller v3.1 • 100% Brazilian Arguments
      </footer>
    </div>
  );
};

export default App;
