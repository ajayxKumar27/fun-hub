// ============================================================================
// User Service
// Manages user identification and persistence
// ============================================================================

const USER_STORAGE_KEY = 'gaming_app_user';
const ROOM_STORAGE_KEY = 'gaming_app_room';
const GAME_STORAGE_KEY = 'gaming_app_game';

export class UserService {
  // Get or create user UID
  static getOrCreateUID() {
    let uid = localStorage.getItem('gaming_app_uid');
    if (!uid) {
      uid = this.generateUID();
      localStorage.setItem('gaming_app_uid', uid);
    }
    return uid;
  }

  // Generate unique ID
  static generateUID() {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Save user data
  static saveUser(userData) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
  }

  // Get saved user data
  static getSavedUser() {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  }

  // Clear user data
  static clearUser() {
    localStorage.removeItem(USER_STORAGE_KEY);
  }

  // Save room data
  static saveRoom(roomData) {
    localStorage.setItem(ROOM_STORAGE_KEY, JSON.stringify(roomData));
  }

  // Get saved room data
  static getSavedRoom() {
    const saved = localStorage.getItem(ROOM_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  }

  // Clear room data
  static clearRoom() {
    localStorage.removeItem(ROOM_STORAGE_KEY);
  }

  // Save game state
  static saveGameState(gameState) {
    localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(gameState));
  }

  // Get saved game state
  static getSavedGameState() {
    const saved = localStorage.getItem(GAME_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  }

  // Clear game state
  static clearGameState() {
    localStorage.removeItem(GAME_STORAGE_KEY);
  }
}
