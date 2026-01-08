
import React, { useState, useEffect } from 'react';
import Home from './components/Home';
import ModeSelection from './components/ModeSelection';
import TeamEntry from './components/TeamEntry';
import MatchFixing from './components/MatchFixing';
import TossSimulator from './components/TossSimulator';
import MatchController from './components/MatchController';
import MatchSummary from './components/MatchSummary';
import RecentMatches from './components/RecentMatches';
import PlayerStatsModal from './components/PlayerStatsModal';
import LoginPage from './components/LoginPage';
import { MatchState, Team, Player } from './types';
import { getPitchPrediction } from './services/geminiService';
import { MatchService } from './services/matchService';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'mode-select' | 'team-entry' | 'recent' | 'fixing' | 'toss' | 'match' | 'summary' | 'login'>('home');
  const [matchState, setMatchState] = useState<MatchState | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<{ name?: string, email?: string } | null>(null);
  const [recentMatches, setRecentMatches] = useState<MatchState[]>([]);
  const [savedTeams, setSavedTeams] = useState<any[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const matches = await MatchService.getRecentMatches();
      setRecentMatches(matches);

      const savedT = localStorage.getItem('gully_teams');
      if (savedT) setSavedTeams(JSON.parse(savedT));

      const auth = localStorage.getItem('gully_auth');
      if (auth) {
        setIsLoggedIn(true);
        setUserProfile(JSON.parse(auth));
      }
    };
    loadData();
  }, []);

  const triggerSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 800);
  };

  const handleLoginSuccess = (user: { name?: string, email?: string }) => {
    setIsLoggedIn(true);
    setUserProfile(user);
    localStorage.setItem('gully_auth', JSON.stringify(user));
    setView('home');
    triggerSync();
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserProfile(null);
    localStorage.removeItem('gully_auth');
    setView('home');
  };

  const saveSingleTeamToStorage = (team: any) => {
    if (!team.name) return;
    triggerSync();
    const existing = [...savedTeams];
    const idx = existing.findIndex(e => e.name.toLowerCase() === team.name.toLowerCase());
    
    if (idx > -1) {
      existing[idx] = { ...team, lastUsed: Date.now() };
    } else {
      existing.push({ ...team, lastUsed: Date.now() });
    }
    
    const sorted = existing.sort((a, b) => (b.lastUsed || 0) - (a.lastUsed || 0)).slice(0, 20);
    setSavedTeams(sorted);
    localStorage.setItem('gully_teams', JSON.stringify(sorted));
  };

  const deleteTeamFromStorage = (teamName: string) => {
    triggerSync();
    const filtered = savedTeams.filter(t => t.name !== teamName);
    setSavedTeams(filtered);
    localStorage.setItem('gully_teams', JSON.stringify(filtered));
  };

  const initMatchFixing = (data: { teamA: any, teamB: any }) => {
    saveSingleTeamToStorage(data.teamA);
    saveSingleTeamToStorage(data.teamB);

    const createTeam = (t: any): Team => ({
      name: t.name,
      captain: t.captain,
      logo: t.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(t.name)}`,
      players: t.players.map((pData: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: pData.name,
        photo: pData.photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(pData.name)}`,
        runsScored: 0,
        ballsFaced: 0,
        fours: 0,
        sixes: 0,
        wickets: 0,
        ballsBowled: 0,
        runsConceded: 0
      })),
      score: 0,
      wickets: 0,
      balls: 0,
      overs: "0.0"
    });

    const teamA = createTeam(data.teamA);
    const teamB = createTeam(data.teamB);

    setMatchState({
      id: Date.now().toString(),
      teamA,
      teamB,
      battingTeam: 'A',
      bowlingTeam: 'B',
      currentInnings: 1,
      strikerId: null,
      currentBowlerId: null,
      overs: [],
      maxOvers: 10,
      maxOversPerBowler: 5,
      tossWinner: null,
      tossChoice: null,
      pitchPrediction: "Analyzing pitch...",
      isMatchFinished: false,
      pomResult: null,
      history: []
    });
    setView('fixing');
  };

  const proceedToToss = async () => {
    if (!matchState) return;
    const pitch = await getPitchPrediction("The Local Street Pitch");
    setMatchState({ ...matchState, pitchPrediction: pitch });
    setView('toss');
  };

  const startMatch = (winner: 'A' | 'B', choice: 'bat' | 'bowl') => {
    if (!matchState) return;
    const battingTeam = choice === 'bat' ? winner : (winner === 'A' ? 'B' : 'A');
    setMatchState({
      ...matchState,
      tossWinner: winner,
      tossChoice: choice,
      battingTeam,
      bowlingTeam: battingTeam === 'A' ? 'B' : 'A',
      matchStartTime: Date.now()
    });
    setView('match');
  };

  const handleMatchFinish = async (finalState: MatchState) => {
    const stateWithEnd = { ...finalState, matchEndTime: Date.now() };
    setMatchState(stateWithEnd);
    triggerSync();
    await MatchService.saveMatch(stateWithEnd);
    const updatedMatches = await MatchService.getRecentMatches();
    setRecentMatches(updatedMatches);
    setView('summary');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-indigo-700 text-white p-4 shadow-lg sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('home')}>
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-indigo-700 shadow-inner">
              <i className="fas fa-mound text-2xl"></i>
            </div>
            <h1 className="text-xl font-bold italic tracking-wider">GullyScorer Pro</h1>
          </div>

          {isSyncing && (
            <div className="hidden sm:flex items-center gap-2 bg-black/20 px-3 py-1 rounded-full animate-pulse border border-white/10">
              <i className="fas fa-cloud-upload-alt text-[10px]"></i>
              <span className="text-[10px] font-black uppercase tracking-widest">Syncing to Cloud...</span>
            </div>
          )}

          <div className="flex items-center gap-4">
            {isLoggedIn && (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs font-bold uppercase tracking-widest text-indigo-200">
                  {userProfile?.name || 'Pro User'}
                </span>
                <button 
                  onClick={handleLogout}
                  className="bg-white/10 hover:bg-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition border border-white/20"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full p-4 pb-24 flex flex-col">
        {view === 'home' && (
          <Home 
            isLoggedIn={isLoggedIn} 
            onGetStarted={() => setView('mode-select')} 
            onLoginClick={() => setView('login')} 
          />
        )}
        {view === 'login' && <LoginPage onLoginSuccess={handleLoginSuccess} onBack={() => setView('home')} />}
        {view === 'mode-select' && <ModeSelection onPlayMatch={() => setView('team-entry')} onRecentMatches={() => setView('recent')} onBack={() => setView('home')} />}
        {view === 'team-entry' && <TeamEntry savedTeams={savedTeams} onDeleteTeam={deleteTeamFromStorage} onSaveTeam={saveSingleTeamToStorage} onComplete={initMatchFixing} onBack={() => setView('mode-select')} />}
        {view === 'fixing' && matchState && <MatchFixing teamA={matchState.teamA} teamB={matchState.teamB} onGo={proceedToToss} onBack={() => setView('team-entry')} />}
        {view === 'recent' && <RecentMatches matches={recentMatches} onBack={() => setView('mode-select')} onView={(m) => { setMatchState(m); setView('summary'); }} />}
        {view === 'toss' && matchState && <TossSimulator teamA={matchState.teamA} teamB={matchState.teamB} pitchReport={matchState.pitchPrediction} onTossComplete={startMatch} onBack={() => setView('fixing')} />}
        {view === 'match' && matchState && <MatchController matchState={matchState} setMatchState={setMatchState} onFinish={handleMatchFinish} onPlayerClick={setSelectedPlayer} onBack={() => setView('toss')} />}
        {view === 'summary' && matchState && <MatchSummary matchState={matchState} onPlayerClick={setSelectedPlayer} onBack={() => setView('home')} />}
      </main>

      {selectedPlayer && (
        <PlayerStatsModal player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />
      )}
    </div>
  );
};

export default App;
