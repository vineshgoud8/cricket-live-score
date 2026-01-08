
import React, { useState } from 'react';
import { Team } from '../types';

interface TossSimulatorProps {
  teamA: Team;
  teamB: Team;
  onTossComplete: (winner: 'A' | 'B', choice: 'bat' | 'bowl') => void;
  pitchReport: string;
  onBack: () => void;
}

const TossSimulator: React.FC<TossSimulatorProps> = ({ teamA, teamB, onTossComplete, pitchReport, onBack }) => {
  const [isFlipping, setIsFlipping] = useState(false);
  const [tossResult, setTossResult] = useState<{ winner: 'A' | 'B'; side: 'Heads' | 'Tails' } | null>(null);

  const handleFlip = () => {
    setIsFlipping(true);
    setTossResult(null);

    // Simulate flip animation for 2 seconds
    setTimeout(() => {
      const isHeads = Math.random() > 0.5;
      const winner = Math.random() > 0.5 ? 'A' : 'B';
      setTossResult({ winner, side: isHeads ? 'Heads' : 'Tails' });
      setIsFlipping(false);
    }, 2000);
  };

  const winnerTeam = tossResult?.winner === 'A' ? teamA : teamB;

  return (
    <div className="bg-white rounded-3xl shadow-2xl p-8 text-center border-t-8 border-indigo-600 animate-in fade-in zoom-in duration-300">
      <style>{`
        @keyframes coin-flip {
          0% { transform: translateY(0) rotateX(0); }
          25% { transform: translateY(-120px) rotateX(720deg); }
          50% { transform: translateY(-180px) rotateX(1440deg); }
          75% { transform: translateY(-120px) rotateX(2160deg); }
          100% { transform: translateY(0) rotateX(2880deg); }
        }
        .animate-coin {
          animation: coin-flip 2s cubic-bezier(0.45, 0.05, 0.55, 0.95);
        }
      `}</style>

      <div className="mb-8 space-y-2">
        <h2 className="text-3xl font-black text-indigo-900 uppercase tracking-tight italic">THE BIG TOSS</h2>
        <div className="flex justify-center items-center gap-8 py-4">
          <div className="text-center group">
            <div className="relative">
              <img src={teamA.logo} className="w-16 h-16 rounded-full mx-auto shadow-md border-2 border-indigo-100 group-hover:scale-110 transition-transform" />
              <div className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">TEAM A</div>
            </div>
            <p className="text-xs font-black mt-2 text-indigo-600 uppercase">Cap. {teamA.captain}</p>
          </div>
          <div className="text-slate-300 text-xl font-black italic">VS</div>
          <div className="text-center group">
            <div className="relative">
              <img src={teamB.logo} className="w-16 h-16 rounded-full mx-auto shadow-md border-2 border-rose-100 group-hover:scale-110 transition-transform" />
              <div className="absolute -top-1 -right-1 bg-rose-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">TEAM B</div>
            </div>
            <p className="text-xs font-black mt-2 text-rose-600 uppercase">Cap. {teamB.captain}</p>
          </div>
        </div>
        <div className="mt-4 p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex items-start gap-3 text-left">
          <i className="fas fa-microphone-alt text-indigo-400 mt-1"></i>
          <div>
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Pitch Report</p>
            <p className="text-sm text-indigo-900 italic leading-snug">"{pitchReport}"</p>
          </div>
        </div>
      </div>

      <div className="relative h-64 flex items-center justify-center mb-6">
        <div className={`w-32 h-32 rounded-full border-8 transition-all duration-300 flex flex-col items-center justify-center shadow-2xl relative
          ${isFlipping ? 'animate-coin' : ''} 
          ${tossResult?.side === 'Heads' ? 'bg-amber-400 border-amber-600 text-amber-900' : 
            tossResult?.side === 'Tails' ? 'bg-slate-300 border-slate-500 text-slate-700' : 
            'bg-indigo-600 border-indigo-800 text-white'}`}
        >
          {isFlipping ? (
            <i className="fas fa-coins text-5xl"></i>
          ) : (
            <>
              {tossResult ? (
                <>
                  <i className={`fas ${tossResult.side === 'Heads' ? 'fa-crown' : 'fa-building-columns'} text-3xl mb-1`}></i>
                  <span className="text-xl font-black">{tossResult.side}</span>
                </>
              ) : (
                <span className="text-4xl font-black">?</span>
              )}
            </>
          )}
        </div>
        
        {isFlipping && (
          <div className="absolute bottom-4 w-16 h-4 bg-black/10 rounded-full blur-md animate-pulse"></div>
        )}
      </div>

      {!tossResult && !isFlipping && (
        <div className="flex flex-col gap-4 max-w-xs mx-auto">
          <button 
            onClick={handleFlip}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl transition shadow-xl transform active:scale-95 text-lg flex items-center justify-center gap-3"
          >
            <i className="fas fa-hand-sparkles"></i>
            FLIP THE COIN
          </button>
          
          <button 
            onClick={onBack}
            className="bg-white border-2 border-slate-200 text-slate-500 py-3 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition shadow-md flex items-center justify-center gap-2"
          >
            <i className="fas fa-arrow-left"></i>
            Back
          </button>
        </div>
      )}

      {isFlipping && (
        <div className="space-y-2">
          <p className="text-slate-400 font-bold italic animate-pulse">The coin is in the air...</p>
          <div className="flex justify-center gap-1">
            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-75"></span>
            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-150"></span>
            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-300"></span>
          </div>
        </div>
      )}

      {tossResult && !isFlipping && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-inner border-b-4 border-amber-500">
            <div className="flex items-center justify-center gap-3 mb-2">
              <img src={winnerTeam.logo} className="w-8 h-8 rounded-full bg-white p-0.5" alt={winnerTeam.name} />
              <h3 className="text-2xl font-black italic uppercase">{winnerTeam.name} WINS!</h3>
            </div>
            <p className="text-sm text-indigo-400 font-bold uppercase tracking-widest">
              Captain {winnerTeam.captain}, choose wisely!
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button 
              onClick={() => onTossComplete(tossResult.winner, 'bat')}
              className="flex-1 bg-white border-4 border-indigo-600 text-indigo-600 hover:bg-indigo-50 font-black py-5 rounded-2xl transition shadow-lg flex items-center justify-center gap-3 group"
            >
              <i className="fas fa-baseball-bat-ball text-xl group-hover:rotate-45 transition-transform"></i>
              WE'LL BAT FIRST
            </button>
            <button 
              onClick={() => onTossComplete(tossResult.winner, 'bowl')}
              className="flex-1 bg-slate-800 text-white hover:bg-slate-900 font-black py-5 rounded-2xl transition shadow-lg flex items-center justify-center gap-3 group"
            >
              <i className="fas fa-circle-nodes text-xl group-hover:scale-110 transition-transform"></i>
              WE'LL BOWL FIRST
            </button>
          </div>

          <button 
            onClick={() => setTossResult(null)}
            className="text-slate-400 text-xs font-black uppercase tracking-widest hover:text-slate-600 transition"
          >
            Re-flip?
          </button>
        </div>
      )}
    </div>
  );
};

export default TossSimulator;
