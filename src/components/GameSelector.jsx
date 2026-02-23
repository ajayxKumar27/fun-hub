import React from 'react';

// ============================================================================
// Game Selector Component
// Shows available games to play
// ============================================================================

export function GameSelector({ onSelectGame, roomPlayers, onLeaveRoom, currentRoom }) {
  const games = [
    {
      id: 'tictactoe',
      name: 'Tic-Tac-Toe',
      icon: '⭕',
      minPlayers: 2,
      maxPlayers: 2,
      description: 'Classic 3x3 grid game',
    },
    {
      id: 'chat',
      name: 'Chat',
      icon: '💬',
      minPlayers: 1,
      maxPlayers: 999,
      description: 'Text messaging',
    },
  ];

  return (
    <div className="h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-black flex flex-col p-4 sm:p-6">
      {/* Header with Leave Button */}
      <div className="mb-6 pb-4 border-b border-purple-500 flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Choose Activity</h2>
          <p className="text-gray-400 text-sm">Room: <span className="text-purple-400 font-semibold">{currentRoom}</span></p>
          <p className="text-gray-400">Players online: {roomPlayers.length}</p>
        </div>
        <button
          onClick={onLeaveRoom}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition"
        >
          Leave Room
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
        {games.map((game) => {
          const canPlay =
            roomPlayers.length >= game.minPlayers && roomPlayers.length <= game.maxPlayers;

          return (
            <button
              key={game.id}
              onClick={() => canPlay && onSelectGame(game.id)}
              disabled={!canPlay}
              className={`relative overflow-hidden rounded-lg border-2 p-6 transition-all transform ${
                canPlay
                  ? 'border-purple-500 bg-white bg-opacity-10 hover:bg-opacity-20 hover:scale-105 cursor-pointer hover:shadow-lg hover:shadow-purple-500/50'
                  : 'border-gray-600 bg-gray-900 bg-opacity-50 cursor-not-allowed opacity-50'
              }`}
            >
              {/* Background gradient */}
              <div
                className={`absolute inset-0 opacity-0 ${
                  canPlay ? 'group-hover:opacity-10' : ''
                }`}
              />

              {/* Content */}
              <div className="relative z-10 text-center">
                <div className="text-5xl mb-3">{game.icon}</div>
                <h3 className="text-xl font-bold text-white mb-1">{game.name}</h3>
                <p className="text-gray-400 text-sm mb-3">{game.description}</p>

                {/* Requirements */}
                {!canPlay && (
                  <div className="text-yellow-400 text-xs">
                    Need {game.minPlayers} player{game.minPlayers > 1 ? 's' : ''} (have {roomPlayers.length})
                  </div>
                )}

                {canPlay && (
                  <div className="text-green-400 text-xs">
                    ✓ Ready to play
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Players List */}
      <div className="mt-6 pt-6 border-t border-purple-500">
        <p className="text-gray-400 text-sm mb-3">Players in room:</p>
        <div className="flex flex-wrap gap-2">
          {roomPlayers.map((player, idx) => (
            <div
              key={idx}
              className="px-3 py-1 bg-purple-600 rounded-full text-white text-sm"
            >
              {player.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
