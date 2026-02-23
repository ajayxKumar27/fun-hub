// ============================================================================
// Room Name Utility
// Generates and manages random room names for easy selection
// ============================================================================

const ROOM_NAMES = [
  // Fantasy
  'Dragon Nest',
  'Dark Night',
  'Shadow Realm',
];

/**
 * Generates random room names from the predefined list
 * @param {number} count - Number of room names to generate
 * @returns {string[]} Array of random room names
 */
export function generateRoomNames(count = 3) {
  const shuffled = [...ROOM_NAMES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Gets a unique room name from the predefined list
 * For creating a new room
 * @returns {string} A random room name
 */
export function generateUniqueRoomName() {
  return ROOM_NAMES[Math.floor(Math.random() * ROOM_NAMES.length)];
}
