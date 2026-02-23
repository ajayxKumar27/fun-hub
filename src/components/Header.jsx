import React from 'react';
import { ConnectionStatus } from './ConnectionStatus';

// ============================================================================
// Header Component
// Displays app title and connection status
// ============================================================================

export function Header({ isConnected, socketId, currentRoom }) {
  return (
    <header className="bg-black bg-opacity-50 border-b border-purple-500 sticky top-0 z-50 h-16">
      <div className="h-full px-4 py-3 sm:py-4 flex justify-between items-center gap-4">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          {/* Title */}
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-white truncate">🎮 Gaming Hub</h1>
            <p className="text-gray-400 text-xs sm:text-sm truncate">
              {currentRoom ? `In Room: ${currentRoom}` : 'Real-time Multiplayer Games'}
            </p>
          </div>
        </div>

        {/* Connection Status */}
        <ConnectionStatus isConnected={isConnected} socketId={socketId} />
      </div>
    </header>
  );
}
