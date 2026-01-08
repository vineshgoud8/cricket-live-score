
export interface Player {
  id: string;
  name: string;
  photo?: string; // URL or base64 for profile picture
  runsScored: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  wickets: number;
  ballsBowled: number;
  runsConceded: number;
}

export interface Team {
  name: string;
  captain: string;
  logo: string; // Base64 or placeholder URL
  players: Player[];
  score: number;
  wickets: number;
  balls: number;
  overs: string;
}

export interface Ball {
  runs: number;
  isExtra: boolean;
  extraType?: 'wide' | 'noball';
  isWicket: boolean;
  batsmanId: string;
  bowlerId: string;
  innings: number;
}

export interface MatchState {
  id: string;
  teamA: Team;
  teamB: Team;
  battingTeam: 'A' | 'B';
  bowlingTeam: 'A' | 'B';
  currentInnings: 1 | 2;
  strikerId: string | null;
  currentBowlerId: string | null;
  overs: Ball[][];
  maxOvers: number;
  maxOversPerBowler: number;
  tossWinner: 'A' | 'B' | null;
  tossChoice: 'bat' | 'bowl' | null;
  pitchPrediction: string;
  isMatchFinished: boolean;
  pomResult: string | null;
  history: Ball[];
  matchStartTime?: number;
  matchEndTime?: number;
}
