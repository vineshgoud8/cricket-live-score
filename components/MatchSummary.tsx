
import React, { useEffect, useState } from 'react';
import { MatchState, Player, Ball, Team } from '../types';
import { getPlayerOfTheMatch } from '../services/geminiService';

interface MatchSummaryProps {
  matchState: MatchState;
  onPlayerClick: (player: Player) => void;
  onBack: () => void;
}

const MatchSummary: React.FC<MatchSummaryProps> = ({ matchState, onPlayerClick, onBack }) => {
  const [pom, setPom] = useState<string | null>(null);
  const [loadingPom, setLoadingPom] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const teamA = matchState.teamA;
  const teamB = matchState.teamB;

  /**
   * Helper to format overs in gully style: 0.1 to 0.6, then 1.1 to 1.6, etc.
   */
  const formatGullyOvers = (totalBalls: number) => {
    if (totalBalls === 0) return "0.0";
    const completedOvers = Math.floor((totalBalls - 1) / 6);
    const ballsInCurrentOver = ((totalBalls - 1) % 6) + 1;
    return `${completedOvers}.${ballsInCurrentOver}`;
  };

  // Determine which team batted when
  const teamABattedFirst = (matchState.tossWinner === 'A' && matchState.tossChoice === 'bat') || 
                          (matchState.tossWinner === 'B' && matchState.tossChoice === 'bowl');
  
  const firstInningsBattingTeam = teamABattedFirst ? teamA : teamB;
  const firstInningsBowlingTeam = teamABattedFirst ? teamB : teamA;
  const secondInningsBattingTeam = teamABattedFirst ? teamB : teamA;
  const secondInningsBowlingTeam = teamABattedFirst ? teamA : teamB;

  let winner = null;
  let margin = "";

  if (secondInningsBattingTeam.score > firstInningsBattingTeam.score) {
    winner = secondInningsBattingTeam;
    margin = `${secondInningsBattingTeam.players.length - secondInningsBattingTeam.wickets} Wickets`;
  } else if (firstInningsBattingTeam.score > secondInningsBattingTeam.score) {
    winner = firstInningsBattingTeam;
    margin = `${firstInningsBattingTeam.score - secondInningsBattingTeam.score} Runs`;
  } else {
    margin = "Tied Match";
  }

  const handleRevealPOM = async () => {
    setIsRevealed(true);
    if (!pom) {
      setLoadingPom(true);
      const result = await getPlayerOfTheMatch({
        teamA: { name: teamA.name, score: teamA.score, players: teamA.players },
        teamB: { name: teamB.name, score: teamB.score, players: teamB.players },
        winner: winner?.name || "Tie",
        margin
      });
      setPom(result);
      setLoadingPom(false);
    }
  };

  const getFinalDuration = () => {
    if (!matchState.matchStartTime || !matchState.matchEndTime) return "N/A";
    const diff = Math.floor((matchState.matchEndTime - matchState.matchStartTime) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes}m ${seconds}s`;
  };

  const getPlayerName = (id: string) => {
    const allPlayers = [...teamA.players, ...teamB.players];
    return allPlayers.find(p => p.id === id)?.name || "Unknown";
  };

  const renderInningsScorecard = (battingTeam: Team, bowlingTeam: Team, inningsNum: number) => {
    return (
      <div className="space-y-6">
        <div className="bg-slate-900 text-white p-6 rounded-3xl flex justify-between items-center shadow-lg">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 mb-1">Innings {inningsNum}</p>
            <h4 className="text-2xl font-black italic">{battingTeam.name}</h4>
          </div>
          <div className="text-right">
            <span className="text-4xl font-black">{battingTeam.score}/{battingTeam.wickets}</span>
            <p className="text-xs font-bold opacity-60">({formatGullyOvers(battingTeam.balls)} Overs)</p>
          </div>
        </div>

        {/* Batting Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 grid grid-cols-12 text-[10px] font-black uppercase text-slate-400 tracking-widest">
            <div className="col-span-5">Batter</div>
            <div className="col-span-2 text-center">R</div>
            <div className="col-span-2 text-center">B</div>
            <div className="col-span-1 text-center">4s</div>
            <div className="col-span-1 text-center">6s</div>
            <div className="col-span-1 text-center">SR</div>
          </div>
          <div className="divide-y divide-slate-100">
            {battingTeam.players.map(p => {
              const sr = p.ballsFaced > 0 ? ((p.runsScored / p.ballsFaced) * 100).toFixed(1) : "0.0";
              const isOut = matchState.history.some(b => b.batsmanId === p.id && b.isWicket && b.innings === inningsNum);
              return (
                <div key={p.id} className="px-4 py-3 grid grid-cols-12 items-center hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onPlayerClick(p)}>
                  <div className="col-span-5 flex items-center gap-2">
                    <span className={`font-bold text-sm ${isOut ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                      {p.name} {p.id === battingTeam.captain ? '(c)' : ''}
                    </span>
                    {!isOut && p.ballsFaced > 0 && <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>}
                  </div>
                  <div className="col-span-2 text-center font-black text-slate-900">{p.runsScored}</div>
                  <div className="col-span-2 text-center text-xs text-slate-500">{p.ballsFaced}</div>
                  <div className="col-span-1 text-center text-xs text-slate-500">{p.fours}</div>
                  <div className="col-span-1 text-center text-xs text-slate-500">{p.sixes}</div>
                  <div className="col-span-1 text-center text-[10px] font-bold text-indigo-600">{sr}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bowling Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 grid grid-cols-12 text-[10px] font-black uppercase text-slate-400 tracking-widest">
            <div className="col-span-5">Bowler</div>
            <div className="col-span-2 text-center">O</div>
            <div className="col-span-2 text-center">R</div>
            <div className="col-span-2 text-center">W</div>
            <div className="col-span-1 text-center">ER</div>
          </div>
          <div className="divide-y divide-slate-100">
            {bowlingTeam.players.filter(p => p.ballsBowled > 0).map(p => {
              const economy = p.ballsBowled > 0 ? (p.runsConceded / (p.ballsBowled / 6)).toFixed(1) : "0.0";
              return (
                <div key={p.id} className="px-4 py-3 grid grid-cols-12 items-center hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onPlayerClick(p)}>
                  <div className="col-span-5 font-bold text-sm text-slate-800">
                    {p.name}
                  </div>
                  <div className="col-span-2 text-center text-xs font-bold text-slate-600">{formatGullyOvers(p.ballsBowled)}</div>
                  <div className="col-span-2 text-center text-sm font-black text-slate-900">{p.runsConceded}</div>
                  <div className="col-span-2 text-center text-sm font-black text-rose-600">{p.wickets}</div>
                  <div className="col-span-1 text-center text-[10px] font-bold text-slate-500">{economy}</div>
                </div>
              );
            })}
            {bowlingTeam.players.filter(p => p.ballsBowled === 0).length > 0 && (
              <div className="px-4 py-2 bg-slate-50/50 text-[9px] font-bold text-slate-400 italic">
                Did not bowl: {bowlingTeam.players.filter(p => p.ballsBowled === 0).map(p => p.name).join(", ")}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Result Header */}
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white rounded-[40px] p-10 text-center shadow-2xl relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-400/20 rounded-full blur-3xl"></div>
        
        <h2 className="text-sm font-black opacity-70 uppercase tracking-[0.3em] mb-4">Final Match Results</h2>
        
        {winner ? (
          <>
            <div className="text-5xl font-black mb-6 uppercase tracking-tighter drop-shadow-md leading-tight">
              {winner.name} <br/><span className="text-indigo-200">CHAMPIONS!</span>
            </div>
            <div className="flex flex-col items-center gap-3">
              <p className="text-xl font-bold bg-white/20 backdrop-blur-md py-3 px-8 rounded-2xl inline-block border border-white/20">
                Victory by {margin}
              </p>
              <div className="flex items-center gap-2 text-indigo-200 text-xs font-black uppercase tracking-widest bg-black/20 px-4 py-1.5 rounded-full">
                <i className="fas fa-stopwatch"></i>
                Total Duration: {getFinalDuration()}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-6">
            <div className="text-5xl font-black uppercase tracking-tighter drop-shadow-md">
              MATCH <span className="text-indigo-200">TIED!</span>
            </div>
            <p className="text-lg font-bold">Both teams finished on level scores.</p>
          </div>
        )}
      </div>

      {/* AI Player of the Match Section */}
      <div className={`transition-all duration-700 ${isRevealed ? 'scale-100' : 'scale-95 opacity-90'}`}>
        {!isRevealed ? (
          <button 
            onClick={handleRevealPOM}
            className="w-full bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 p-8 rounded-3xl shadow-xl flex flex-col items-center justify-center gap-4 group hover:shadow-2xl hover:scale-[1.02] transition-all border-4 border-white"
          >
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-white text-4xl group-hover:animate-bounce">
              <i className="fas fa-medal"></i>
            </div>
            <div className="text-center text-white">
              <h3 className="text-2xl font-black uppercase tracking-tight">Reveal Player of the Match</h3>
              <p className="text-amber-100 font-medium text-sm">AI Selection based on match impact</p>
            </div>
          </button>
        ) : (
          <div className="bg-white rounded-3xl p-8 border-4 border-amber-400 shadow-2xl relative overflow-hidden animate-in zoom-in duration-500">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <i className="fas fa-trophy text-[12rem]"></i>
            </div>
            <h3 className="text-2xl font-black text-amber-600 mb-6 flex items-center gap-3">
              <i className="fas fa-star animate-pulse text-amber-400"></i>
              PLAYER OF THE MATCH
            </h3>
            
            {loadingPom ? (
              <div className="flex flex-col items-center justify-center py-10 gap-4 text-amber-700">
                <i className="fas fa-circle-notch fa-spin text-4xl"></i>
                <span className="font-black italic text-lg uppercase tracking-wider">AI Analysis in Progress...</span>
              </div>
            ) : (
              <div className="relative z-10">
                <div className="bg-amber-50 border-l-8 border-amber-500 p-6 rounded-2xl italic">
                  <p className="text-xl text-amber-900 font-bold leading-relaxed mb-2">
                    "{pom}"
                  </p>
                  <p className="text-xs text-amber-600 font-black uppercase tracking-widest">— GullyScorer AI Team</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Complete Scorecards Section */}
      <div className="space-y-12">
        <div className="text-center">
          <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight flex items-center justify-center gap-3">
            <i className="fas fa-file-invoice text-indigo-600"></i>
            Full Match Scorecard
          </h3>
          <p className="text-slate-400 text-xs font-bold uppercase mt-1">Detailed Batting & Bowling Stats</p>
        </div>

        {/* 1st Innings */}
        {renderInningsScorecard(firstInningsBattingTeam, firstInningsBowlingTeam, 1)}

        {/* 2nd Innings */}
        {renderInningsScorecard(secondInningsBattingTeam, secondInningsBowlingTeam, 2)}
      </div>

      {/* Ball by Ball Timeline */}
      <div className="bg-white rounded-[32px] shadow-xl overflow-hidden border border-slate-200">
        <button 
          onClick={() => setShowHistory(!showHistory)}
          className="w-full p-6 flex justify-between items-center bg-slate-50 hover:bg-slate-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <i className="fas fa-list-ul text-indigo-600 text-xl"></i>
            <h3 className="text-xl font-black text-slate-800 uppercase">Ball-by-Ball Timeline</h3>
          </div>
          <i className={`fas fa-chevron-down transition-transform duration-300 ${showHistory ? 'rotate-180' : ''}`}></i>
        </button>
        
        {showHistory && (
          <div className="max-h-[600px] overflow-y-auto animate-in slide-in-from-top-2 duration-300">
             <div className="space-y-6 p-4">
              {[1, 2].map(inn => (
                <div key={inn}>
                  <div className="bg-slate-100 p-3 px-6 text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 rounded-xl">
                    Innings {inn} Timeline
                  </div>
                  <div className="divide-y divide-slate-100">
                    {matchState.history.filter(b => b.innings === inn).map((ball, index) => {
                      return (
                        <div key={index} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors">
                          <div className="w-10 h-10 rounded-full bg-white border border-slate-100 shadow-sm flex items-center justify-center font-black text-slate-500 text-[10px] shrink-0">
                            {ball.isExtra ? 'EXT' : `${Math.floor(index / 6)}.${(index % 6) + 1}`}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <p className="text-sm font-bold text-slate-700 truncate">
                                {getPlayerName(ball.batsmanId)} <span className="text-slate-400 font-normal">v</span> {getPlayerName(ball.bowlerId)}
                              </p>
                              <div className="flex gap-2 shrink-0">
                                {ball.isWicket && <span className="bg-rose-600 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter animate-bounce">WICKET</span>}
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter ${ball.isExtra ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                  {ball.runs} RUNS {ball.isExtra && `(${ball.extraType?.toUpperCase()})`}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-4">
        <button 
          onClick={() => window.location.reload()}
          className="w-full bg-slate-900 hover:bg-black text-white py-6 rounded-3xl font-black text-xl shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3 border-4 border-slate-800"
        >
          <i className="fas fa-sync"></i>
          START NEW MATCH
        </button>
        
        <button 
          onClick={onBack}
          className="w-full bg-white border-2 border-slate-200 text-slate-500 py-4 rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition shadow-md flex items-center justify-center gap-2"
        >
          <i className="fas fa-home"></i>
          Main Menu
        </button>
      </div>
    </div>
  );
};

export default MatchSummary;
