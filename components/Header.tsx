
import React from 'react';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ isDark, onToggleTheme }) => {
  return (
    <header className="w-full flex items-center justify-between p-4 max-w-4xl mx-auto">
      <div className="text-left">
        <h1 className="text-2xl md:text-4xl font-black text-azul drop-shadow-[0_0_6px_rgba(255,215,0,0.5)]">
          🇧🇷 PetistaKiller 3.1
        </h1>
        <p className="text-amarelo text-sm md:text-base font-semibold mt-1">
          Gere argumentos e poste direto nos Stories.
        </p>
      </div>
      <button 
        onClick={onToggleTheme}
        className="w-10 h-10 rounded-full border-2 border-azul flex items-center justify-center text-xl bg-transparent transition-transform hover:scale-110 active:scale-95"
        title="Alternar Tema"
      >
        {isDark ? '☀️' : '🌙'}
      </button>
    </header>
  );
};

export default Header;
