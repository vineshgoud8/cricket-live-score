
import React from 'react';
import { MatchState } from '../types';

interface RecentMatchesProps {
  matches: MatchState[];
  onBack: () => void;
  onView: (m: MatchState) => void;
}

const RecentMatches: React.FC<RecentMatchesProps> = ({ matches, onBack, onView }) => {
  return (
    <div className="flex-1 flex flex-col space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-4 bg-white rounded-2xl shadow-md hover:bg-slate-50 transition">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h2 className="text-2xl font-black uppercase italic">Match History</h2>
      </div>

      <div className="space-y-4">
        {matches.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl text-center text-slate-400 font-medium italic">
            No matches played yet. Go win some trophies!
          </div>
        ) : (
          matches.map(m => (
            <div 
              key={m.id}
              onClick={() => onView(m)}
              className="bg-white p-6 rounded-3xl shadow-lg hover:shadow-xl transition cursor-pointer flex items-center justify-between group border-2 border-transparent hover:border-indigo-100"
            >
              <div className="flex items-center gap-6">
                <div className="flex -space-x-4">
                  <img src={m.teamA.logo} className="w-12 h-12 rounded-full border-2 border-white shadow-md bg-white" />
                  <img src={m.teamB.logo} className="w-12 h-12 rounded-full border-2 border-white shadow-md bg-white" />
                </div>
                <div>
                  <h4 className="font-black text-slate-800 text-lg">
                    {m.teamA.name} <span className="text-slate-400 italic font-medium px-2">v</span> {m.teamB.name}
                  </h4>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                    {new Date(m.matchStartTime || 0).toLocaleDateString()} • {m.maxOvers} Overs
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-indigo-600 font-black">VIEW STATS</p>
                <i className="fas fa-chevron-right text-slate-200 group-hover:text-indigo-400 transition-colors"></i>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentMatches;
