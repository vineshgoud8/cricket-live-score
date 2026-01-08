
import React from 'react';

interface HomeProps {
  isLoggedIn: boolean;
  onGetStarted: () => void;
  onLoginClick: () => void;
}

const Home: React.FC<HomeProps> = ({ isLoggedIn, onGetStarted, onLoginClick }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-10 animate-in fade-in duration-700">
      <div className="relative">
        <div className="w-48 h-48 bg-indigo-600 rounded-[40px] rotate-12 absolute -inset-2 opacity-20 blur-xl animate-pulse"></div>
        <div className="w-48 h-48 bg-white rounded-[40px] shadow-2xl flex items-center justify-center text-indigo-600 text-8xl relative z-10 border-4 border-indigo-50">
          <i className="fas fa-mound"></i>
        </div>
      </div>
      
      <div className="space-y-4 max-w-lg">
        <h2 className="text-6xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
          GullyScorer <span className="text-indigo-600">Pro</span>
        </h2>
        <p className="text-slate-500 font-bold text-xl leading-relaxed">
          {isLoggedIn 
            ? "Ready for the next match, Champion? Let's rule the street." 
            : "The ultimate score tracking companion for street cricket legends."}
        </p>
      </div>

      <div className="w-full max-w-sm">
        {isLoggedIn ? (
          <button 
            onClick={onGetStarted}
            className="group relative w-full bg-indigo-600 hover:bg-indigo-700 text-white text-2xl font-black px-12 py-7 rounded-[32px] shadow-2xl transition-all transform hover:-translate-y-2 active:scale-95 flex items-center justify-center gap-4 overflow-hidden border-b-8 border-indigo-800"
          >
            <span className="relative z-10">GET STARTED</span>
            <i className="fas fa-play relative z-10 group-hover:translate-x-2 transition-transform"></i>
            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform"></div>
          </button>
        ) : (
          <button 
            onClick={onLoginClick}
            className="group relative w-full bg-slate-900 hover:bg-black text-white text-2xl font-black px-12 py-7 rounded-[32px] shadow-2xl transition-all transform hover:-translate-y-2 active:scale-95 flex items-center justify-center gap-4 overflow-hidden border-b-8 border-slate-700"
          >
            <i className="fas fa-user-circle relative z-10"></i>
            <span className="relative z-10 uppercase italic tracking-wider">LOGIN TO PLAY</span>
            <div className="absolute inset-0 bg-white/5 translate-y-full group-hover:translate-y-0 transition-transform"></div>
          </button>
        )}
      </div>

      <div className="pt-12 grid grid-cols-3 gap-8 text-slate-400 font-black text-[10px] uppercase tracking-[0.2em]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-md border border-slate-100 mb-1">
            <i className="fas fa-bolt text-amber-500 text-xl"></i>
          </div>
          <span>Real-time</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-md border border-slate-100 mb-1">
            <i className="fas fa-robot text-indigo-400 text-xl"></i>
          </div>
          <span>AI Insights</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-md border border-slate-100 mb-1">
            <i className="fas fa-chart-line text-green-500 text-xl"></i>
          </div>
          <span>Deep Stats</span>
        </div>
      </div>

      <footer className="pt-12 pb-4">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
          COPYRIGHTS TO VINESH08@.TECH.COM
        </p>
      </footer>
    </div>
  );
};

export default Home;
