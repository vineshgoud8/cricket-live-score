
import React, { useState, useEffect } from 'react';
import { MatchState, Player, Team, Ball } from '../types';
import { getBallCommentary } from '../services/geminiService';

interface MatchControllerProps {
  matchState: MatchState;
  setMatchState: (state: MatchState) => void;
  onFinish: (state: MatchState) => void;
  onPlayerClick: (player: Player) => void;
  onBack: () => void;
}

const MatchController: React.FC<MatchControllerProps> = ({ matchState, setMatchState, onFinish, onPlayerClick, onBack }) => {
  const [showPlayerSelect, setShowPlayerSelect] = useState<'striker' | 'bowler' | null>(null);
  const [showInningsBreak, setShowInningsBreak] = useState(false);
  const [showSubMenu, setShowSubMenu] = useState(false);
  const [currentCommentary, setCurrentCommentary] = useState<string>("The street is clear! Let's play single-batsman style!");
  const [isCommentaryLoading, setIsCommentaryLoading] = useState(false);
  const [elapsedTime, setElapsedTime] = useState<string>("00:00");
  const [lastBowlerId, setLastBowlerId] = useState<string | null>(null);

  const battingTeamKey = matchState.battingTeam === 'A' ? 'teamA' : 'teamB';
  const bowlingTeamKey = matchState.bowlingTeam === 'A' ? 'teamA' : 'teamB';

  const battingTeam = matchState[battingTeamKey];
  const bowlingTeam = matchState[bowlingTeamKey];

  const target = matchState.currentInnings === 2 
    ? (matchState.battingTeam === 'A' ? matchState.teamB.score : matchState.teamA.score) + 1 
    : null;

  const striker = battingTeam.players.find(p => p.id === matchState.strikerId);
  const bowler = bowlingTeam.players.find(p => p.id === matchState.currentBowlerId);

  /**
   * Helper to format overs in gully style: 0.1 to 0.6, then 1.1 to 1.6, etc.
   */
  const formatGullyOvers = (totalBalls: number) => {
    if (totalBalls === 0) return "0.0";
    const completedOvers = Math.floor((totalBalls - 1) / 6);
    const ballsInCurrentOver = ((totalBalls - 1) % 6) + 1;
    return `${completedOvers}.${ballsInCurrentOver}`;
  };

  useEffect(() => {
    if (!matchState.matchStartTime) return;
    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - (matchState.matchStartTime || 0)) / 1000);
      const minutes = Math.floor(diff / 60).toString().padStart(2, '0');
      const seconds = (diff % 60).toString().padStart(2, '0');
      setElapsedTime(`${minutes}:${seconds}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [matchState.matchStartTime]);

  useEffect(() => {
    // Automatic trigger for selection modals
    if (!matchState.strikerId && !showInningsBreak && !matchState.isMatchFinished) {
      setShowPlayerSelect('striker');
    } else if (!matchState.currentBowlerId && !showInningsBreak && !matchState.isMatchFinished) {
      setShowPlayerSelect('bowler');
    } else {
      setShowPlayerSelect(null);
    }
  }, [matchState.strikerId, matchState.currentBowlerId, showInningsBreak, matchState.isMatchFinished]);

  const recordBall = async (runs: number, options: { isExtra?: boolean, extraType?: 'wide' | 'noball', isWicket?: boolean } = {}) => {
    if (!striker || !bowler) return;

    const { isExtra = false, extraType, isWicket = false } = options;
    const newMatchState = { ...matchState };
    const newBattingTeam = { ...newMatchState[battingTeamKey] };
    const newBowlingTeam = { ...newMatchState[bowlingTeamKey] };

    const ballRecord: Ball = { 
      runs: runs + (isExtra ? 1 : 0), 
      isExtra, 
      extraType, 
      isWicket, 
      batsmanId: striker.id, 
      bowlerId: bowler.id,
      innings: matchState.currentInnings
    };
    newMatchState.history = [...matchState.history, ballRecord];

    // Score Calculation
    if (extraType === 'wide' || extraType === 'noball') {
      newBattingTeam.score += (runs + 1);
      // Valid balls do NOT increment on extras
    } else {
      newBattingTeam.score += runs;
      newBattingTeam.balls += 1; // 1 more valid ball
    }

    if (isWicket) newBattingTeam.wickets += 1;

    setIsCommentaryLoading(true);
    getBallCommentary({
      batsman: striker.name, bowler: bowler.name, runs, isWicket, isExtra, extraType,
      score: `${newBattingTeam.score}/${newBattingTeam.wickets}`
    }).then(comm => {
      setCurrentCommentary(comm);
      setIsCommentaryLoading(false);
    });

    // Update Player Stats
    newBattingTeam.players = newBattingTeam.players.map(p => {
      if (p.id === striker.id) {
        return { ...p, runsScored: p.runsScored + (isExtra ? 0 : runs), ballsFaced: p.ballsFaced + (isExtra ? 0 : 1),
          fours: p.fours + (runs === 4 ? 1 : 0), sixes: p.sixes + (runs === 6 ? 1 : 0) };
      }
      return p;
    });

    newBowlingTeam.players = newBowlingTeam.players.map(p => {
      if (p.id === bowler.id) {
        return { ...p, runsConceded: p.runsConceded + runs + (isExtra ? 1 : 0), wickets: p.wickets + (isWicket ? 1 : 0),
          ballsBowled: p.ballsBowled + (isExtra ? 0 : 1) };
      }
      return p;
    });

    const totalBalls = newBattingTeam.balls;
    newBattingTeam.overs = formatGullyOvers(totalBalls);

    newMatchState[battingTeamKey] = newBattingTeam;
    newMatchState[bowlingTeamKey] = newBowlingTeam;

    // Check for Over Completion (6 valid balls in the team count)
    const ballsInOver = totalBalls % 6;
    if (ballsInOver === 0 && !isExtra && totalBalls > 0) {
      setLastBowlerId(bowler.id); // Remember who just finished
      newMatchState.currentBowlerId = null; // Reset to force new bowler selection
      setCurrentCommentary(`OVER COMPLETED! ${Math.floor(totalBalls / 6)} overs done. Change the bowler!`);
    }

    if (isWicket) newMatchState.strikerId = null;

    // Check innings/match finish
    const isAllOut = newBattingTeam.wickets >= newBattingTeam.players.length;
    const isOversFinished = Math.floor(totalBalls / 6) >= matchState.maxOvers;
    const isTargetReached = target && newBattingTeam.score >= target;

    if (matchState.currentInnings === 1) {
      if (isAllOut || isOversFinished) {
        setShowInningsBreak(true);
        setMatchState(newMatchState);
        return;
      }
    } else {
      if (isTargetReached || isAllOut || isOversFinished) {
        newMatchState.isMatchFinished = true;
        onFinish(newMatchState);
        return;
      }
    }

    setMatchState(newMatchState);
  };

  const undoLastBall = () => {
    if (matchState.history.length === 0) return;
    
    const lastBall = matchState.history[matchState.history.length - 1];
    
    // Only undo if it's from the current innings
    if (lastBall.innings !== matchState.currentInnings) {
      alert("Cannot undo balls from a previous innings.");
      return;
    }

    const newMatchState = { ...matchState };
    const newBattingTeam = { ...newMatchState[battingTeamKey] };
    const newBowlingTeam = { ...newMatchState[bowlingTeamKey] };

    // Reverse Score
    if (lastBall.extraType === 'wide' || lastBall.extraType === 'noball') {
      newBattingTeam.score -= lastBall.runs;
    } else {
      newBattingTeam.score -= lastBall.runs;
      newBattingTeam.balls -= 1;
    }

    if (lastBall.isWicket) newBattingTeam.wickets -= 1;

    // Reverse Player Stats
    newBattingTeam.players = newBattingTeam.players.map(p => {
      if (p.id === lastBall.batsmanId) {
        const runs = lastBall.runs - (lastBall.isExtra && lastBall.extraType ? 1 : 0);
        return { 
          ...p, 
          runsScored: Math.max(0, p.runsScored - (lastBall.isExtra ? 0 : runs)), 
          ballsFaced: Math.max(0, p.ballsFaced - (lastBall.isExtra ? 0 : 1)),
          fours: Math.max(0, p.fours - (runs === 4 ? 1 : 0)), 
          sixes: Math.max(0, p.sixes - (runs === 6 ? 1 : 0)) 
        };
      }
      return p;
    });

    newBowlingTeam.players = newBowlingTeam.players.map(p => {
      if (p.id === lastBall.bowlerId) {
        return { 
          ...p, 
          runsConceded: Math.max(0, p.runsConceded - lastBall.runs), 
          wickets: Math.max(0, p.wickets - (lastBall.isWicket ? 1 : 0)),
          ballsBowled: Math.max(0, p.ballsBowled - (lastBall.isExtra ? 0 : 1)) 
        };
      }
      return p;
    });

    // Re-calculate Overs String using formatGullyOvers
    newBattingTeam.overs = formatGullyOvers(newBattingTeam.balls);

    // Restore IDs if they were cleared
    if (lastBall.isWicket) newMatchState.strikerId = lastBall.batsmanId;
    
    // If it was the end of an over, we need to restore the bowler
    if (newMatchState.currentBowlerId === null) {
      newMatchState.currentBowlerId = lastBall.bowlerId;
    }

    newMatchState[battingTeamKey] = newBattingTeam;
    newMatchState[bowlingTeamKey] = newBowlingTeam;
    newMatchState.history = matchState.history.slice(0, -1);
    
    // Close break modal if it was open
    if (showInningsBreak) setShowInningsBreak(false);
    
    setMatchState(newMatchState);
    setCurrentCommentary("Correction! Last ball reverted.");
  };

  const handleSubstitution = (type: 'striker' | 'bowler') => {
    if (type === 'striker') {
      setMatchState({ ...matchState, strikerId: null });
      setCurrentCommentary(`Substitution requested! ${striker?.name} is retiring from the crease.`);
    } else {
      setMatchState({ ...matchState, currentBowlerId: null });
      setCurrentCommentary(`Bowler substitution! ${bowler?.name} handed the ball to someone else.`);
    }
    setShowSubMenu(false);
  };

  const startSecondInnings = () => {
    const nextBattingTeam = matchState.battingTeam === 'A' ? 'B' : 'A';
    setMatchState({
      ...matchState,
      currentInnings: 2,
      battingTeam: nextBattingTeam,
      bowlingTeam: nextBattingTeam === 'A' ? 'B' : 'A',
      strikerId: null,
      currentBowlerId: null,
    });
    setLastBowlerId(null);
    setShowInningsBreak(false);
  };

  const selectPlayer = (id: string) => {
    if (showPlayerSelect === 'striker') setMatchState({ ...matchState, strikerId: id });
    if (showPlayerSelect === 'bowler') setMatchState({ ...matchState, currentBowlerId: id });
    setShowPlayerSelect(null);
  };

  const canUndo = matchState.history.length > 0 && 
                  matchState.history[matchState.history.length - 1].innings === matchState.currentInnings;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-2xl mx-auto pb-10">
      {/* Scoreboard */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden border-b-8 border-indigo-600">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <i className="fas fa-street-view text-[12rem] rotate-12"></i>
        </div>
        
        <div className="flex flex-col items-center gap-4 mb-8 relative z-10 text-center">
            <img src={battingTeam.logo} className="w-20 h-20 rounded-2xl shadow-xl bg-white border-4 border-indigo-900 mb-2" alt={battingTeam.name} />
            <div>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400">
                Innings {matchState.currentInnings}
              </span>
              <h2 className="text-4xl font-black italic">{battingTeam.name}</h2>
            </div>
            <div className={`mt-2 flex items-center gap-2 px-6 py-2 rounded-full border border-indigo-500/50 bg-indigo-600/20 text-indigo-300`}>
              <i className="fas fa-stopwatch animate-pulse"></i>
              <span className="text-xl font-black font-mono tracking-tighter">{elapsedTime}</span>
            </div>
        </div>

        <div className="text-center mb-6 relative z-10">
          <div className="flex justify-center items-end gap-3">
             <span className="text-8xl font-black tracking-tighter leading-none">{battingTeam.score}/{battingTeam.wickets}</span>
             <span className="text-3xl font-bold text-indigo-300/60 mb-2">({battingTeam.overs})</span>
          </div>
          
          {target && (
            <div className="mt-6 p-4 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 inline-block px-10">
              <p className="text-indigo-400 text-xs font-black uppercase tracking-widest mb-1">Target: {target}</p>
              <p className="text-2xl font-black text-white">
                {target - battingTeam.score} <span className="text-sm font-bold opacity-60">Needed from</span> { (matchState.maxOvers * 6) - battingTeam.balls } <span className="text-sm font-bold opacity-60">Balls</span>
              </p>
            </div>
          )}
        </div>

        {/* Striker Card */}
        <div 
          onClick={() => striker && onPlayerClick(striker)}
          className={`p-6 rounded-3xl border-2 cursor-pointer hover:bg-white/10 transition max-w-sm mx-auto ${matchState.strikerId ? 'bg-indigo-900/40 border-indigo-500 shadow-indigo-500/20 shadow-lg' : 'bg-slate-800 border-slate-700'}`}
        >
          <div className="flex justify-between items-center mb-3">
             <p className="text-[10px] text-indigo-400 uppercase font-black tracking-widest">Active Striker</p>
             {striker?.id === battingTeam.captain && <i className="fas fa-crown text-xs text-amber-500"></i>}
          </div>
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-white border-4 border-indigo-500 shrink-0 shadow-lg">
              <img src={striker?.photo} className="w-full h-full object-cover" alt={striker?.name} />
            </div>
            <div className="min-w-0">
              <p className="font-black truncate text-2xl">{striker?.name || 'WAITING...'}</p>
              <div className="flex gap-4 mt-1">
                <p className="text-lg font-bold text-indigo-200">{striker?.runsScored || 0} <span className="text-xs font-normal opacity-60">Runs</span></p>
                <p className="text-lg font-bold text-indigo-400">{striker?.ballsFaced || 0} <span className="text-xs font-normal opacity-60">Balls</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Commentary */}
      <div className="bg-white rounded-3xl shadow-xl border-4 border-indigo-50 overflow-hidden">
        <div className="p-6">
          {isCommentaryLoading ? (
            <div className="flex items-center justify-center gap-4 text-slate-400 animate-pulse italic">
               <i className="fas fa-circle-notch fa-spin"></i>
               <span>Analyzing delivery...</span>
            </div>
          ) : (
            <p className="text-slate-800 font-bold italic text-center text-xl leading-relaxed">
              "{currentCommentary}"
            </p>
          )}
        </div>
      </div>

      {/* Bowler Card */}
      <div 
        onClick={() => bowler && onPlayerClick(bowler)}
        className="bg-white rounded-2xl shadow-lg p-6 flex justify-between items-center border-l-[16px] border-rose-500 cursor-pointer hover:bg-slate-50 transition transform hover:-translate-y-1"
      >
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-white rounded-full overflow-hidden border-2 border-rose-500 shadow-md">
            {bowler?.photo ? (
              <img src={bowler.photo} className="w-full h-full object-cover" alt={bowler.name} />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-rose-600 text-2xl font-black">
                <i className="fas fa-baseball"></i>
              </div>
            )}
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Bowler</p>
            <p className="font-black text-2xl text-slate-900">{bowler?.name || 'SELECT BOWLER'}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-slate-800">{bowler?.wickets}-{bowler?.runsConceded}</p>
          <p className="text-xs text-rose-500 font-black uppercase">Overs: {bowler ? formatGullyOvers(bowler.ballsBowled) : '0.0'}</p>
        </div>
      </div>

      {/* Score Controls */}
      <div className="grid grid-cols-4 gap-4">
        {[0, 1, 2, 3, 4, 6].map(runs => (
          <button 
            key={runs}
            onClick={() => recordBall(runs)}
            disabled={!!showPlayerSelect || showInningsBreak}
            className="h-20 bg-white border-b-8 border-slate-200 rounded-3xl font-black text-4xl hover:border-indigo-600 hover:text-indigo-600 transition-all transform active:scale-90 disabled:opacity-50 shadow-xl"
          >
            {runs}
          </button>
        ))}
        <button 
          onClick={() => recordBall(0, { isExtra: true, extraType: 'wide' })}
          disabled={!!showPlayerSelect || showInningsBreak}
          className="h-20 bg-amber-50 border-b-8 border-amber-200 text-amber-700 rounded-3xl font-black text-2xl hover:bg-amber-100 disabled:opacity-50 shadow-xl"
        >
          WIDE
        </button>
        <button 
          onClick={() => recordBall(0, { isExtra: true, extraType: 'noball' })}
          disabled={!!showPlayerSelect || showInningsBreak}
          className="h-20 bg-orange-50 border-b-8 border-orange-200 text-orange-700 rounded-3xl font-black text-2xl hover:bg-orange-100 disabled:opacity-50 shadow-xl"
        >
          NB
        </button>

        <button 
          onClick={undoLastBall}
          disabled={!canUndo}
          className="h-20 bg-slate-100 border-b-8 border-slate-300 text-slate-600 rounded-3xl font-black text-xl hover:bg-slate-200 disabled:opacity-30 shadow-xl flex items-center justify-center gap-2"
        >
          <i className="fas fa-undo"></i> UNDO
        </button>

        <button 
          onClick={() => recordBall(0, { isWicket: true })}
          disabled={!!showPlayerSelect || showInningsBreak}
          className="col-span-2 h-20 bg-rose-600 text-white rounded-3xl font-black text-3xl hover:bg-rose-700 shadow-2xl transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4"
        >
          <i className="fas fa-outdent"></i> WICKET
        </button>

        <button 
          onClick={() => setShowSubMenu(!showSubMenu)}
          disabled={!!showPlayerSelect || showInningsBreak}
          className="h-20 bg-indigo-100 border-b-8 border-indigo-300 text-indigo-700 rounded-3xl font-black text-xl hover:bg-indigo-200 disabled:opacity-50 shadow-xl flex items-center justify-center gap-2"
        >
          <i className="fas fa-user-friends"></i> SUB
        </button>
      </div>

      {/* Substitution Menu */}
      {showSubMenu && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-6" onClick={() => setShowSubMenu(false)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xs overflow-hidden animate-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
            <div className="p-6 bg-indigo-600 text-white text-center">
              <h4 className="text-xl font-black uppercase italic">Substitution</h4>
              <p className="text-[10px] font-bold opacity-70 tracking-widest uppercase">Select Tactical Move</p>
            </div>
            <div className="p-4 space-y-3">
              <button 
                onClick={() => handleSubstitution('striker')}
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl flex items-center gap-4 hover:border-indigo-500 hover:bg-indigo-50 transition-all text-left"
              >
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                  <i className="fas fa-baseball-bat-ball"></i>
                </div>
                <div>
                  <p className="font-black text-slate-900">Change Batsman</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Swap active striker</p>
                </div>
              </button>
              <button 
                onClick={() => handleSubstitution('bowler')}
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl flex items-center gap-4 hover:border-rose-500 hover:bg-rose-50 transition-all text-left"
              >
                <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center text-rose-600">
                  <i className="fas fa-baseball"></i>
                </div>
                <div>
                  <p className="font-black text-slate-900">Change Bowler</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Mid-over switch</p>
                </div>
              </button>
              <button 
                onClick={() => setShowSubMenu(false)}
                className="w-full py-3 text-slate-400 font-black text-xs uppercase tracking-widest"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Innings Break Modal */}
      {showInningsBreak && (
        <div className="fixed inset-0 bg-indigo-900/90 backdrop-blur-xl z-[150] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-500 text-center">
            <div className="p-10 space-y-6">
              <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-5xl mx-auto border-4 border-indigo-50">
                <i className="fas fa-trophy"></i>
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-black text-indigo-400 uppercase tracking-widest">Innings {matchState.currentInnings} Complete</h3>
                <p className="text-4xl font-black text-slate-900">{battingTeam.name}</p>
              </div>
              <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100">
                 <p className="text-6xl font-black text-indigo-600">{battingTeam.score}/{battingTeam.wickets}</p>
                 <p className="text-sm font-bold text-slate-400 mt-2 uppercase tracking-widest">Target for {bowlingTeam.name}: <span className="text-slate-900">{battingTeam.score + 1}</span></p>
              </div>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={startSecondInnings}
                  className="w-full bg-slate-900 text-white font-black py-6 rounded-3xl text-xl shadow-xl hover:bg-black transition-all transform hover:-translate-y-1"
                >
                  START 2ND INNINGS <i className="fas fa-play ml-2"></i>
                </button>
                <button 
                  onClick={undoLastBall}
                  className="w-full bg-white border-2 border-slate-200 text-slate-400 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition"
                >
                  <i className="fas fa-undo mr-2"></i> Undo Last Ball
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selection Modals */}
      {showPlayerSelect && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 bg-indigo-600 text-white text-center">
              <i className={`fas ${showPlayerSelect === 'bowler' ? 'fa-baseball' : 'fa-user-plus'} text-4xl mb-4`}></i>
              <h3 className="text-2xl font-black uppercase italic">
                {showPlayerSelect === 'striker' ? 'Next Batsman' : 'Select New Bowler'}
              </h3>
              {showPlayerSelect === 'bowler' && (
                <p className="text-xs font-bold text-indigo-200 mt-2 uppercase tracking-widest">Over completion! Transfer strike to next bowler.</p>
              )}
            </div>
            <div className="p-6 space-y-3">
              {(showPlayerSelect === 'striker' ? battingTeam : bowlingTeam).players.map(p => {
                 const hasWicket = matchState.history.some(b => b.batsmanId === p.id && b.isWicket && b.innings === matchState.currentInnings);
                 
                 // Bowler can't bowl two overs in a row
                 const isConsecutiveBowler = showPlayerSelect === 'bowler' && p.id === lastBowlerId;
                 const overLimitReached = showPlayerSelect === 'bowler' && p.ballsBowled >= (matchState.maxOversPerBowler * 6);

                 return (
                   <button 
                    key={p.id}
                    onClick={() => selectPlayer(p.id)}
                    disabled={
                      (showPlayerSelect === 'striker' && hasWicket) ||
                      (showPlayerSelect === 'bowler' && (isConsecutiveBowler || overLimitReached))
                    }
                    className="w-full text-left p-4 rounded-2xl border-4 border-slate-100 hover:border-indigo-600 hover:bg-indigo-50 font-black transition-all flex justify-between items-center group disabled:opacity-30"
                   >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-200 shrink-0">
                        <img src={p.photo} className="w-full h-full object-cover" alt={p.name} />
                      </div>
                      <div>
                        <p className="text-lg">{p.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          {showPlayerSelect === 'striker' 
                            ? (hasWicket ? 'OUT' : 'READY') 
                            : isConsecutiveBowler ? 'CONSECUTIVE (WAIT)' : `Overs: ${formatGullyOvers(p.ballsBowled)}`}
                        </p>
                      </div>
                    </div>
                    {p.id === (showPlayerSelect === 'striker' ? battingTeam.captain : bowlingTeam.captain) && <i className="fas fa-crown text-amber-500"></i>}
                   </button>
                );
              })}
            </div>
            {/* Added an undo button inside player selection as well in case they cleared striker/bowler incorrectly */}
            <div className="p-4 border-t bg-slate-50">
                <button 
                  onClick={undoLastBall}
                  className="w-full py-3 text-slate-500 font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                >
                   <i className="fas fa-undo"></i> Undo Incorrect Call
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchController;
