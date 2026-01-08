
import { MatchState, Team, Player, Ball } from '../types';

/**
 * MatchService simulates a Node.js backend.
 * It handles "DB" operations (LocalStorage) and core business logic.
 */
export const MatchService = {
  // Save a match to "DB"
  async saveMatch(match: MatchState): Promise<void> {
    const history = JSON.parse(localStorage.getItem('gully_matches') || '[]');
    const updated = [match, ...history].slice(0, 50); // Keep last 50 matches
    localStorage.setItem('gully_matches', JSON.stringify(updated));
    this.updateCareerStats(match);
  },

  // Get Match History
  async getRecentMatches(): Promise<MatchState[]> {
    return JSON.parse(localStorage.getItem('gully_matches') || '[]');
  },

  // Update Player Career Stats (Aggregation)
  updateCareerStats(match: MatchState): void {
    const career = JSON.parse(localStorage.getItem('gully_career') || '{}');
    const allPlayers = [...match.teamA.players, ...match.teamB.players];

    allPlayers.forEach(p => {
      if (!career[p.name]) {
        career[p.name] = { runs: 0, wickets: 0, balls: 0, matches: 0 };
      }
      career[p.name].runs += p.runsScored;
      career[p.name].wickets += p.wickets;
      career[p.name].balls += p.ballsFaced;
      career[p.name].matches += 1;
    });

    localStorage.setItem('gully_career', JSON.stringify(career));
  },

  // Get individual player career
  getPlayerCareer(name: string) {
    const career = JSON.parse(localStorage.getItem('gully_career') || '{}');
    return career[name] || { runs: 0, wickets: 0, balls: 0, matches: 0 };
  }
};
