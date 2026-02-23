import React from 'react';

// ============================================================================
// Join Room Panel Component
// Handles room joining and player information display
// ============================================================================

export function JoinRoomPanel({
  roomId,
  setRoomId,
  playerName,
  setPlayerName,
  currentRoom,
  roomPlayers,
  socketId,
  isConnected,
  onJoinRoom,
  onLeaveRoom,
  statusMessage,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onJoinRoom();
  };

  return (
    <div className="space-y-4">
      {/* Join Room Form */}
      <div className="bg-white bg-opacity-5 border border-purple-500 rounded-lg p-4">
        <h2 className="text-lg font-bold text-white mb-4">⚙️ Settings</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Player Name Input */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-1">Your Name</label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              disabled={!!currentRoom}
              maxLength="20"
              className="w-full px-3 py-2 bg-gray-900 border border-purple-400 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
            />
          </div>

          {/* Room ID Input */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-1">Room ID</label>
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="e.g., room123"
              disabled={!!currentRoom}
              maxLength="50"
              className="w-full px-3 py-2 bg-gray-900 border border-purple-400 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
            />
          </div>

          {/* Join Button */}
          <button
            type="submit"
            disabled={!isConnected || !!currentRoom}
            className="w-full px-3 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
          >
            {currentRoom ? '✓ Joined' : 'Join Room'}
          </button>
        </form>
      </div>

      {/* Status Message */}
      {statusMessage && (
        <div className="p-3 bg-yellow-900 bg-opacity-50 border border-yellow-500 rounded-lg">
          <p className="text-yellow-200 text-xs">{statusMessage}</p>
        </div>
      )}

      {/* Leave Room Button */}
      {currentRoom && (
        <button
          onClick={onLeaveRoom}
          className="w-full px-3 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition text-sm"
        >
          Leave Room
        </button>
      )}

      {/* Room Info Panel */}
      {currentRoom && (
        <div className="bg-white bg-opacity-5 border border-green-500 rounded-lg p-4">
          <h3 className="text-lg font-bold text-white mb-4">🎮 Room Info</h3>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-gray-400">Room ID:</p>
              <p className="text-white font-mono text-xs break-all">{currentRoom}</p>
            </div>
            <div>
              <p className="text-gray-400">Your Name:</p>
              <p className="text-white">{playerName}</p>
            </div>
            <div>
              <p className="text-gray-400 mb-2">Players Online: {roomPlayers.length}</p>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {roomPlayers.slice(0, 3).map((player, idx) => (
                    <div
                      key={idx}
                      className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 border-2 border-gray-900 flex items-center justify-center text-xs font-bold text-white"
                      title={player.name}
                    >
                      {player.name[0].toUpperCase()}
                    </div>
                  ))}
                  {roomPlayers.length > 3 && (
                    <div className="w-7 h-7 rounded-full bg-gray-700 border-2 border-gray-900 flex items-center justify-center text-xs font-bold text-white">
                      +{roomPlayers.length - 3}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Players List */}
          <div className="mt-4 pt-4 border-t border-gray-600">
            <p className="text-gray-400 text-xs mb-2">Players:</p>
            <ul className="space-y-1">
              {roomPlayers.map((player, idx) => (
                <li key={idx} className="text-green-400 text-xs flex items-center gap-2">
                  <span className="w-1 h-1 bg-green-400 rounded-full"></span>
                  {player.name}
                  {player.socketId === socketId && (
                    <span className="ml-auto text-yellow-400 text-xs">(You)</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
