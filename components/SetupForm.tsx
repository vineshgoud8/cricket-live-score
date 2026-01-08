
import React, { useState } from 'react';

interface SetupFormProps {
  onStart: (data: any) => void;
}

const SetupForm: React.FC<SetupFormProps> = ({ onStart }) => {
  const [teamA, setTeamA] = useState({ name: 'Alpha Strikerz', captain: 'Rohit', players: ['Rohit', 'Surya', 'Hardik'] });
  const [teamB, setTeamB] = useState({ name: 'Beta Blasterz', captain: 'Virat', players: ['Virat', 'Rahul', 'Jadeja'] });
  const [overs, setOvers] = useState(10);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({ teamA, teamB, overs });
  };

  const handlePlayerChange = (team: 'A' | 'B', index: number, value: string) => {
    if (team === 'A') {
      const newPlayers = [...teamA.players];
      newPlayers[index] = value;
      setTeamA({ ...teamA, players: newPlayers });
    } else {
      const newPlayers = [...teamB.players];
      newPlayers[index] = value;
      setTeamB({ ...teamB, players: newPlayers });
    }
  };

  const addPlayer = (team: 'A' | 'B') => {
    if (team === 'A') {
      setTeamA({ ...teamA, players: [...teamA.players, ''] });
    } else {
      setTeamB({ ...teamB, players: [...teamB.players, ''] });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
      <div className="bg-indigo-600 p-6 text-white text-center">
        <h2 className="text-2xl font-black uppercase tracking-tight">Match Setup</h2>
        <p className="text-indigo-100 opacity-80 text-sm">Organize the Gully War below</p>
      </div>

      <div className="p-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Team A */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-indigo-600 border-b border-slate-100 pb-2 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-white border-2 border-indigo-600 text-indigo-600 flex items-center justify-center text-xs font-black">A</span>
              Team A Details
            </h3>
            <input 
              type="text" 
              placeholder="Team Name" 
              value={teamA.name}
              onChange={(e) => setTeamA({...teamA, name: e.target.value})}
              className="w-full p-3 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
              required
            />
            <input 
              type="text" 
              placeholder="Captain Name" 
              value={teamA.captain}
              onChange={(e) => setTeamA({...teamA, captain: e.target.value})}
              className="w-full p-3 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
              required
            />
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Players List (Min 3)</label>
              <div className="space-y-2">
                {teamA.players.map((p, idx) => (
                  <input 
                    key={idx}
                    type="text" 
                    value={p}
                    onChange={(e) => handlePlayerChange('A', idx, e.target.value)}
                    placeholder={`Player ${idx + 1}`}
                    className="w-full p-3 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition"
                    required
                  />
                ))}
              </div>
              <button 
                type="button" 
                onClick={() => addPlayer('A')}
                className="text-indigo-600 text-xs font-bold hover:text-indigo-800 flex items-center gap-1 transition mt-2"
              >
                <i className="fas fa-plus-circle"></i> Add Player
              </button>
            </div>
          </div>

          {/* Team B */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-700 border-b border-slate-100 pb-2 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-white border-2 border-slate-400 text-slate-600 flex items-center justify-center text-xs font-black">B</span>
              Team B Details
            </h3>
            <input 
              type="text" 
              placeholder="Team Name" 
              value={teamB.name}
              onChange={(e) => setTeamB({...teamB, name: e.target.value})}
              className="w-full p-3 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
              required
            />
            <input 
              type="text" 
              placeholder="Captain Name" 
              value={teamB.captain}
              onChange={(e) => setTeamB({...teamB, captain: e.target.value})}
              className="w-full p-3 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
              required
            />
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Players List (Min 3)</label>
              <div className="space-y-2">
                {teamB.players.map((p, idx) => (
                  <input 
                    key={idx}
                    type="text" 
                    value={p}
                    onChange={(e) => handlePlayerChange('B', idx, e.target.value)}
                    placeholder={`Player ${idx + 1}`}
                    className="w-full p-3 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition"
                    required
                  />
                ))}
              </div>
              <button 
                type="button" 
                onClick={() => addPlayer('B')}
                className="text-slate-600 text-xs font-bold hover:text-slate-800 flex items-center gap-1 transition mt-2"
              >
                <i className="fas fa-plus-circle"></i> Add Player
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <label className="block text-sm font-bold text-slate-700 mb-2">Match Overs Configuration</label>
          <div className="flex items-center gap-4">
            <input 
              type="number" 
              min="1" 
              max="50"
              value={overs}
              onChange={(e) => setOvers(parseInt(e.target.value))}
              className="w-24 p-3 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold"
            />
            <span className="text-slate-400 text-sm font-medium">Overs per innings</span>
          </div>
          <p className="mt-4 text-xs text-slate-400 font-medium italic">
            Note: "Throw" bowling style. Max 5 overs per individual bowler as per gully regulations.
          </p>
        </div>

        <button 
          type="submit" 
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-xl transition shadow-lg transform active:scale-95 flex items-center justify-center gap-2"
        >
          GENERATE SCORECARD <i className="fas fa-arrow-right"></i>
        </button>
      </div>
    </form>
  );
};

export default SetupForm;
