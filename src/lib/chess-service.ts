import ChessWebAPI from 'chess-web-api';

// Fix for missing types in chess-web-api or if it's not TS-friendly
// @ts-ignore
const chessAPI = new ChessWebAPI();

export interface ChessGame {
  url: string;
  pgn: string;
  time_control: string;
  end_time: number;
  rated: boolean;
  white: { username: string; rating: number; result: string };
  black: { username: string; rating: number; result: string };
}

export const ChessService = {
  /**
   * Fetches the monthly archives for a player
   * @param username Chess.com username
   * @returns List of archive URLs
   */
  getArchives: async (username: string): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      chessAPI.getPlayerMonthlyArchives(username, {}, (err: any, response: any) => {
        if (err) {
          reject(new Error(`Failed to fetch archives: ${err.message || err}`));
          return;
        }
        if (response.statusCode === 200) {
          resolve(response.body.archives || []);
        } else {
          reject(new Error(`Failed to fetch archives: ${response.statusCode}`));
        }
      });
    });
  },

  /**
   * Fetches games from a specific monthly archive URL or constructed params
   * @param username Chess.com username
   * @param year Year (YYYY)
   * @param month Month (MM)
   * @returns List of games
   */
  getGamesForMonth: async (username: string, year: number, month: number): Promise<ChessGame[]> => {
    return new Promise((resolve, reject) => {
      chessAPI.getPlayerCompleteMonthlyArchives(username, year, month, {}, (err: any, response: any) => {
         if (err) {
            reject(new Error(`Failed to fetch games: ${err.message || err}`));
            return;
         }
        if (response.statusCode === 200) {
          resolve(response.body.games || []);
        } else {
          reject(new Error(`Failed to fetch games: ${response.statusCode}`));
        }
      });
    });
  },

  /**
   * Helper to parse a standard monthly archive URL (e.g. https://api.chess.com/pub/player/erik/games/2009/10)
   */
  parseArchiveUrl: (url: string) => {
    const parts = url.split('/');
    const year = parseInt(parts[parts.length - 2]);
    const month = parseInt(parts[parts.length - 1]);
    return { year, month };
  }
};
