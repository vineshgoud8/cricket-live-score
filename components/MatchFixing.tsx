
import React from 'react';
import { Team } from '../types';

interface MatchFixingProps {
  teamA: Team;
  teamB: Team;
  onGo: () => void;
  onBack: () => void;
}

const MatchFixing: React.FC<MatchFixingProps> = ({ teamA, teamB, onGo, onBack }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center space-y-12 overflow-hidden py-12">
      <div className="relative flex flex-col md:flex-row items-center justify-center gap-12 w-full">
        {/* Team A Logo */}
        <div className="flex flex-col items-center gap-4 animate-in slide-in-from-left-20 duration-1000">
          <div className="w-40 h-40 rounded-full bg-white shadow-2xl border-8 border-indigo-600 flex items-center justify-center overflow-hidden">
             <img src={teamA.logo} className="w-full h-full object-cover" alt={teamA.name} />
          </div>
          <h3 className="text-3xl font-black text-indigo-700 italic">{teamA.name}</h3>
        </div>

        {/* VS text */}
        <div className="relative z-10 animate-in zoom-in spin-in duration-700 delay-500">
          <div className="w-24 h-24 bg-rose-600 text-white rounded-full flex items-center justify-center text-4xl font-black shadow-2xl border-4 border-white italic">
            VS
          </div>
        </div>

        {/* Team B Logo */}
        <div className="flex flex-col items-center gap-4 animate-in slide-in-from-right-20 duration-1000">
          <div className="w-40 h-40 rounded-full bg-white shadow-2xl border-8 border-rose-600 flex items-center justify-center overflow-hidden">
             <img src={teamB.logo} className="w-full h-full object-cover" alt={teamB.name} />
          </div>
          <h3 className="text-3xl font-black text-rose-700 italic">{teamB.name}</h3>
        </div>
      </div>

      <div className="text-center animate-in fade-in duration-1000 delay-1000 pt-8 w-full max-w-sm flex flex-col gap-4">
        <div>
          <p className="text-slate-400 font-black text-sm uppercase tracking-widest mb-2">Match Fixed Successfully!</p>
          <button 
            onClick={onGo}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-3xl font-black py-6 rounded-3xl shadow-2xl transition-all transform hover:-translate-y-2 active:scale-95 flex items-center justify-center gap-2"
          >
            GO <i className="fas fa-play"></i>
          </button>
        </div>

        <button 
          onClick={onBack}
          className="bg-white border-2 border-slate-200 text-slate-500 py-4 rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition shadow-md flex items-center justify-center gap-2"
        >
          <i className="fas fa-arrow-left"></i>
          Back to Registration
        </button>
      </div>
    </div>
  );
};

export default MatchFixing;
