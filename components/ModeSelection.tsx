
import React from 'react';

interface ModeSelectionProps {
  onPlayMatch: () => void;
  onRecentMatches: () => void;
  onBack: () => void;
}

const ModeSelection: React.FC<ModeSelectionProps> = ({ onPlayMatch, onRecentMatches, onBack }) => {
  return (
    <div className="flex-1 flex flex-col justify-center space-y-6 animate-in slide-in-from-bottom-8 duration-500">
      <button 
        onClick={onPlayMatch}
        className="w-full bg-white p-8 rounded-3xl shadow-xl border-4 border-transparent hover:border-indigo-600 transition-all flex items-center justify-between group"
      >
        <div className="text-left">
          <h3 className="text-3xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">PLAY MATCH</h3>
          <p className="text-slate-500 font-medium mt-2">Start a new 10-over gully showdown</p>
        </div>
        <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 text-3xl group-hover:scale-110 transition-transform">
          <i className="fas fa-cricket-bat-ball"></i>
        </div>
      </button>

      <button 
        onClick={onRecentMatches}
        className="w-full bg-slate-900 p-8 rounded-3xl shadow-xl border-4 border-transparent hover:border-slate-400 transition-all flex items-center justify-between group text-white"
      >
        <div className="text-left">
          <h3 className="text-3xl font-black">RECENT MATCHES</h3>
          <p className="text-slate-400 font-medium mt-2">Relive your past street victories</p>
        </div>
        <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center text-white text-3xl group-hover:scale-110 transition-transform">
          <i className="fas fa-history"></i>
        </div>
      </button>

      <div className="pt-8 flex justify-center">
        <button 
          onClick={onBack}
          className="bg-white border-2 border-slate-200 text-slate-500 px-8 py-3 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition flex items-center gap-2 shadow-md"
        >
          <i className="fas fa-arrow-left"></i>
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default ModeSelection;
