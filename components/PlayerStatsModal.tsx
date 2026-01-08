
import React from 'react';
import { Player } from '../types';

interface PlayerStatsModalProps {
  player: Player;
  onClose: () => void;
}

const PlayerStatsModal: React.FC<PlayerStatsModalProps> = ({ player, onClose }) => {
  const strikeRate = player.ballsFaced > 0 
    ? ((player.runsScored / player.ballsFaced) * 100).toFixed(2) 
    : "0.00";

  // Calculate Economy Rate
  const economyRate = player.ballsBowled > 0 
    ? (player.runsConceded / (player.ballsBowled / 6)).toFixed(2) 
    : "0.00";

  /**
   * Helper to format overs in gully style: 0.1 to 0.6, then 1.1 to 1.6, etc.
   */
  const formatGullyOvers = (totalBalls: number) => {
    if (totalBalls === 0) return "0.0";
    const completedOvers = Math.floor((totalBalls - 1) / 6);
    const ballsInCurrentOver = ((totalBalls - 1) % 6) + 1;
    return `${completedOvers}.${ballsInCurrentOver}`;
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-indigo-700 p-6 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/20 hover:bg-black/40 transition"
          >
            <i className="fas fa-times"></i>
          </button>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white rounded-2xl overflow-hidden shadow-lg border-2 border-white">
              <img src={player.photo} className="w-full h-full object-cover" />
            </div>
            <div>
              <h3 className="text-2xl font-black uppercase tracking-tight">{player.name}</h3>
              <p className="text-indigo-200 text-sm font-medium">Player Profile & Stats</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Batting Stats */}
          <div>
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <i className="fas fa-baseball-bat-ball text-indigo-500"></i> Batting Performance
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-2xl font-black text-slate-800">{player.runsScored}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Runs</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-2xl font-black text-slate-800">{player.ballsFaced}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Balls</p>
              </div>
              <div className="bg-indigo-50 p-3 rounded-2xl text-center border border-indigo-100">
                <p className="text-lg font-black text-indigo-700">{strikeRate}</p>
                <p className="text-[10px] font-bold text-indigo-400 uppercase">S/R</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-xl font-black text-slate-700">{player.fours}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">4s</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-xl font-black text-slate-700">{player.sixes}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">6s</p>
              </div>
            </div>
          </div>

          {/* Bowling Stats */}
          <div className="pt-2">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <i className="fas fa-circle-nodes text-rose-500"></i> Bowling Performance
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-rose-50 p-3 rounded-2xl text-center border border-rose-100">
                <p className="text-2xl font-black text-rose-700">{player.wickets}</p>
                <p className="text-[10px] font-bold text-rose-400 uppercase">Wkts</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-2xl font-black text-slate-800">{formatGullyOvers(player.ballsBowled)}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Overs</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-2xl font-black text-slate-800">{player.runsConceded}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Runs</p>
              </div>
              <div className="col-span-3 bg-slate-900 p-3 rounded-2xl flex justify-between items-center px-6">
                <p className="text-slate-400 font-bold text-sm uppercase">Economy Rate</p>
                <p className="text-white font-black text-xl">{economyRate}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100">
          <button 
            onClick={onClose}
            className="w-full bg-white border-2 border-slate-200 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition"
          >
            Close Summary
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlayerStatsModal;
