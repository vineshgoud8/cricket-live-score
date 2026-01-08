
import React, { useState, useRef, useEffect } from 'react';

interface TeamData {
  name: string;
  captain: string;
  logo: string;
  players: { name: string; photo: string }[];
}

interface TeamCardProps {
  label: string;
  data: TeamData;
  setData: React.Dispatch<React.SetStateAction<TeamData>>;
  color: string;
  teamKey: 'A' | 'B';
  startIdx: number;
  inputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  handleKeyDown: (e: React.KeyboardEvent, globalIdx: number) => void;
  triggerUpload: (team: 'A' | 'B', type: 'logo' | 'player', index?: number) => void;
  savedTeams: any[];
  onDeleteTeam: (name: string) => void;
  loadSavedTeam: (teamKey: 'A' | 'B', saved: any) => void;
  onSaveSingle: (data: TeamData) => void;
}

const TeamCard: React.FC<TeamCardProps> = ({ 
  label, data, setData, color, teamKey, startIdx, 
  inputRefs, handleKeyDown, triggerUpload, savedTeams, onDeleteTeam, loadSavedTeam, onSaveSingle 
}) => {
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [showLoadMenu, setShowLoadMenu] = useState(false);

  const updatePlayerName = (index: number, value: string) => {
    const newPlayers = [...data.players];
    newPlayers[index] = { ...newPlayers[index], name: value };
    setData({ ...data, players: newPlayers });
  };

  const addPlayer = () => {
    if (data.players.length >= 11) return;
    setData({ ...data, players: [...data.players, { name: '', photo: '' }] });
  };

  const removePlayer = (index: number) => {
    if (data.players.length <= 3) return;
    const newPlayers = data.players.filter((_, i) => i !== index);
    setData({ ...data, players: newPlayers });
  };

  const handleSave = () => {
    if (!data.name || !data.captain || !data.players.every(p => p.name)) {
      alert("Please fill all details before saving.");
      return;
    }
    setSaveStatus('saving');
    onSaveSingle(data);
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 500);
  };

  const handleLoad = (st: any) => {
    loadSavedTeam(teamKey, st);
    setShowLoadMenu(false);
  };

  return (
    <div className={`bg-white rounded-3xl shadow-xl p-6 border-b-8 border-${color}-600 flex flex-col transition-all duration-300 relative`}>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className={`text-xl font-black text-${color}-600 uppercase italic tracking-tighter`}>Team {label}</h3>
          <button 
            type="button"
            onClick={handleSave}
            disabled={saveStatus !== 'idle'}
            className={`mt-1 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest transition-all ${
              saveStatus === 'saved' ? 'text-green-500' : 'text-slate-400 hover:text-indigo-600'
            }`}
          >
            {saveStatus === 'saving' ? (
              <i className="fas fa-circle-notch fa-spin"></i>
            ) : saveStatus === 'saved' ? (
              <i className="fas fa-check-circle"></i>
            ) : (
              <i className="fas fa-save"></i>
            )}
            {saveStatus === 'saved' ? 'Template Saved' : 'Save Template'}
          </button>
        </div>
        
        <div className="relative">
          <button 
            type="button"
            onClick={() => setShowLoadMenu(!showLoadMenu)}
            className={`text-[9px] font-black px-4 py-2 rounded-full border border-slate-200 transition-all ${showLoadMenu ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
          >
            LOAD TEMPLATE <i className={`fas fa-chevron-${showLoadMenu ? 'up' : 'down'} ml-1`}></i>
          </button>

          {showLoadMenu && (
            <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[100] p-2 animate-in fade-in zoom-in duration-200">
              <div className="px-3 py-2 border-b border-slate-50 mb-1">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Select Saved Team</p>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {savedTeams.length === 0 ? (
                  <p className="text-[10px] text-slate-400 p-4 text-center italic">No templates yet.</p>
                ) : (
                  savedTeams.map((st, idx) => (
                    <div key={idx} className="flex items-center gap-1 group">
                      <button 
                        type="button"
                        onClick={() => handleLoad(st)}
                        className="flex-1 flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl transition-colors text-left"
                      >
                        <img 
                          src={st.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(st.name)}`} 
                          className="w-8 h-8 rounded-lg shrink-0 border border-slate-100" 
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-black text-slate-800 truncate">{st.name}</p>
                          <p className="text-[8px] font-bold text-slate-400 uppercase">{st.players.length} Players</p>
                        </div>
                      </button>
                      <button 
                        type="button"
                        onClick={() => onDeleteTeam(st.name)}
                        className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <i className="fas fa-trash-alt text-[10px]"></i>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-5 flex-1">
        <div className="flex gap-4 items-center">
          <button 
            type="button"
            onClick={() => triggerUpload(teamKey, 'logo')}
            className="w-20 h-20 shrink-0 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 relative overflow-hidden border-2 border-dashed border-slate-200 hover:border-indigo-400 group transition-all shadow-inner"
          >
            {data.logo || data.name ? (
              <img 
                src={data.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(data.name || 'placeholder')}`} 
                className="w-full h-full object-cover" 
                alt="Logo" 
              />
            ) : (
              <div className="text-center">
                <i className="fas fa-image text-xl"></i>
                <p className="text-[7px] font-black mt-1">TAP</p>
              </div>
            )}
            <div className="absolute inset-0 bg-indigo-600/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <i className="fas fa-camera text-white text-xs"></i>
            </div>
          </button>
          <div className="flex-1 space-y-2">
            <input 
              ref={el => inputRefs.current[startIdx] = el}
              placeholder="Team Name"
              className="w-full p-3 bg-slate-50 rounded-xl border-2 border-transparent focus:border-indigo-500 focus:bg-white focus:shadow-lg outline-none font-black text-sm transition-all"
              value={data.name} 
              onChange={e => setData({...data, name: e.target.value})}
              onKeyDown={e => handleKeyDown(e, startIdx)}
            />
            <input 
              ref={el => inputRefs.current[startIdx + 1] = el}
              placeholder="Captain Name"
              className="w-full p-3 bg-slate-50 rounded-xl border-2 border-transparent focus:border-indigo-500 focus:bg-white focus:shadow-lg outline-none font-black text-sm transition-all"
              value={data.captain} 
              onChange={e => setData({...data, captain: e.target.value})}
              onKeyDown={e => handleKeyDown(e, startIdx + 1)}
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex justify-between items-center px-1">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Squad Players ({data.players.length}/11)</p>
            <button 
              type="button"
              onClick={addPlayer}
              disabled={data.players.length >= 11}
              className="text-[9px] font-black text-indigo-600 uppercase hover:underline disabled:opacity-30"
            >
              + Add Player
            </button>
          </div>
          {data.players.map((p, i) => (
            <div key={i} className="flex gap-3 items-center p-2.5 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:shadow-md hover:border-indigo-100 transition-all">
              <button 
                type="button"
                onClick={() => triggerUpload(teamKey, 'player', i)}
                className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-300 overflow-hidden relative border border-slate-200 shrink-0 shadow-sm transition-colors group-hover:border-indigo-300"
              >
                <img 
                  src={p.photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.name || 'default' + teamKey + i}`} 
                  className="w-full h-full object-cover" 
                  alt="Player"
                />
                <div className="absolute inset-0 bg-indigo-600/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <i className="fas fa-camera text-white text-[8px]"></i>
                </div>
              </button>
              <input 
                ref={el => inputRefs.current[startIdx + 2 + i] = el}
                placeholder={`Player ${i + 1} Name`}
                className="flex-1 bg-transparent outline-none font-bold text-sm focus:text-indigo-600 transition-colors"
                value={p.name} 
                onChange={e => updatePlayerName(i, e.target.value)}
                onKeyDown={e => handleKeyDown(e, startIdx + 2 + i)}
              />
              {data.players.length > 3 && (
                <button 
                  type="button"
                  onClick={() => removePlayer(i)}
                  className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-2"
                >
                  <i className="fas fa-times text-xs"></i>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface TeamEntryProps {
  savedTeams: any[];
  onDeleteTeam: (name: string) => void;
  onSaveTeam: (team: any) => void;
  onComplete: (data: any) => void;
  onBack: () => void;
}

const TeamEntry: React.FC<TeamEntryProps> = ({ savedTeams, onDeleteTeam, onSaveTeam, onComplete, onBack }) => {
  const [teamA, setTeamA] = useState<TeamData>({ 
    name: '', captain: '', logo: '', 
    players: [{ name: '', photo: '' }, { name: '', photo: '' }, { name: '', photo: '' }] 
  });
  const [teamB, setTeamB] = useState<TeamData>({ 
    name: '', captain: '', logo: '', 
    players: [{ name: '', photo: '' }, { name: '', photo: '' }, { name: '', photo: '' }] 
  });

  const inputRefs = useRef<(HTMLInputElement | null)[]>(Array(22).fill(null));
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<{ team: 'A' | 'B', type: 'logo' | 'player', index?: number } | null>(null);

  const isReady = teamA.name && teamA.captain && teamA.players.every(p => p.name) &&
                  teamB.name && teamB.captain && teamB.players.every(p => p.name);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isReady) onComplete({ teamA, teamB });
  };

  const handleKeyDown = (e: React.KeyboardEvent, globalIdx: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextIdx = globalIdx + 1;
      if (nextIdx < inputRefs.current.length) {
        inputRefs.current[nextIdx]?.focus();
      } else if (isReady) {
        handleSubmit();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadTarget) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (uploadTarget.type === 'logo') {
          const setter = uploadTarget.team === 'A' ? setTeamA : setTeamB;
          setter(prev => ({ ...prev, logo: base64 }));
        } else if (uploadTarget.type === 'player' && uploadTarget.index !== undefined) {
          const setter = uploadTarget.team === 'A' ? setTeamA : setTeamB;
          setter(prev => {
            const newPlayers = [...prev.players];
            newPlayers[uploadTarget.index!] = { ...newPlayers[uploadTarget.index!], photo: base64 };
            return { ...prev, players: newPlayers };
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = (team: 'A' | 'B', type: 'logo' | 'player', index?: number) => {
    setUploadTarget({ team, type, index });
    fileInputRef.current?.click();
  };

  const loadSavedTeam = (teamKey: 'A' | 'B', saved: any) => {
    if (teamKey === 'A') setTeamA({ ...saved });
    else setTeamB({ ...saved });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        capture="environment"
        onChange={handleFileChange} 
      />
      
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">GULLY ROSTER</h2>
        <div className="flex items-center justify-center gap-2 text-amber-600">
          <i className="fas fa-keyboard animate-pulse text-xs"></i>
          <p className="text-slate-500 font-bold text-xs uppercase">Type name and press ENTER to move fast</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <TeamCard 
            label="A" data={teamA} setData={setTeamA} color="indigo" teamKey="A" startIdx={0} 
            inputRefs={inputRefs} handleKeyDown={handleKeyDown} triggerUpload={triggerUpload}
            savedTeams={savedTeams} onDeleteTeam={onDeleteTeam} loadSavedTeam={loadSavedTeam} onSaveSingle={onSaveTeam}
          />
          <TeamCard 
            label="B" data={teamB} setData={setTeamB} color="rose" teamKey="B" startIdx={11} 
            inputRefs={inputRefs} handleKeyDown={handleKeyDown} triggerUpload={triggerUpload}
            savedTeams={savedTeams} onDeleteTeam={onDeleteTeam} loadSavedTeam={loadSavedTeam} onSaveSingle={onSaveTeam}
          />
        </div>

        <div className="flex flex-col gap-4 max-w-lg mx-auto w-full">
          <button 
            type="submit"
            disabled={!isReady}
            className="w-full bg-slate-900 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black py-6 rounded-3xl text-2xl shadow-2xl transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-4 group border-4 border-white/10"
          >
            LOCK SQUADS <i className="fas fa-shield-halved group-hover:scale-125 transition-transform"></i>
          </button>
          
          <button 
            type="button"
            onClick={onBack}
            className="w-full bg-white border-2 border-slate-200 text-slate-400 py-4 rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition shadow-sm flex items-center justify-center gap-2"
          >
            <i className="fas fa-arrow-left"></i>
            Back
          </button>
        </div>
      </form>
    </div>
  );
};

export default TeamEntry;
