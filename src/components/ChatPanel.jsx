import React, { useEffect, useRef } from 'react';
import { RoomSelector } from './RoomSelector';

// ============================================================================
// Chat Panel Component
// Displays messages and handles message sending
// ============================================================================

export function ChatPanel({ 
  roomId,
  setRoomId,
  playerName,
  setPlayerName,
  messages, 
  messageInput, 
  setMessageInput, 
  currentRoom, 
  onSendMessage, 
  onJoinRoom,
  socketId, 
  isConnected 
}) {
  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSendMessage();
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    onJoinRoom();
  };

  return (
    <div className="h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-black flex flex-col p-4 sm:p-6">
      {!currentRoom ? (
        <>
          {/* Join Room Form - Main Screen */}
          <div className="flex-1 flex items-center justify-center">
            <div className="w-full max-w-md">
              <div className="bg-white bg-opacity-10 backdrop-blur-md border border-purple-500 rounded-lg p-8 shadow-xl">
                <div className="text-center mb-8">
                  <p className="text-6xl mb-4">🎮</p>
                  <h2 className="text-3xl font-bold text-white mb-2">Gaming Hub</h2>
                  <p className="text-gray-400">Join a room to start playing</p>
                </div>

                <form onSubmit={handleJoinSubmit} className="space-y-4">
                  {/* Player Name Input */}
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">Your Name</label>
                    <input
                      type="text"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Enter your name"
                      maxLength="20"
                      autoFocus
                      className="w-full px-4 py-3 bg-gray-900 border border-purple-400 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                    />
                  </div>

                  {/* Room ID Input */}
                  <RoomSelector 
                    onSelectRoom={setRoomId}
                    isConnected={isConnected}
                  />

                  {/* Join Button */}
                  <button
                    type="submit"
                    disabled={!isConnected || !playerName.trim() || !roomId.trim()}
                    className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-lg hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:scale-105 text-lg"
                  >
                    Join Room
                  </button>

                  {/* Connection Status */}
                  {!isConnected && (
                    <div className="p-3 bg-red-900 bg-opacity-50 border border-red-500 rounded-lg">
                      <p className="text-red-200 text-sm text-center">
                        ⚠️ Connecting to server...
                      </p>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Chat Header */}
          <div className="mb-4 pb-4 border-b border-purple-500">
            <h2 className="text-2xl font-bold text-white">Room Chat</h2>
            <p className="text-gray-400 text-sm">Room ID: {currentRoom}</p>
          </div>

          {/* Messages Display */}
          <div className="flex-1 min-h-0 overflow-y-auto mb-4 space-y-3 bg-gray-900 bg-opacity-30 rounded-lg p-4">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <p className="text-gray-500 text-center">Welcome to the room! Start the conversation.</p>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <MessageBubble key={idx} msg={msg} socketId={socketId} playerName={playerName} />
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Message Input Form */}
          <form onSubmit={handleSubmit} className="flex gap-2 flex-shrink-0">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type a message..."
              maxLength="500"
              autoFocus
              className="flex-1 px-4 py-3 bg-gray-900 border border-purple-400 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
            />
            <button
              type="submit"
              disabled={!messageInput.trim()}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:scale-105"
            >
              Send
            </button>
          </form>
        </>
      )}
    </div>
  );
}

// Message Bubble Component
function MessageBubble({ msg, socketId, playerName }) {
  if (msg.type === 'system') {
    return (
      <div className="bg-blue-900 bg-opacity-30 border-l-4 border-blue-500 p-3 rounded">
        <p className="text-blue-300 text-sm">{msg.content}</p>
      </div>
    );
  }

  const isCurrentUser = msg.senderId === socketId;

  return (
    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs ${isCurrentUser ? 'bg-purple-600' : 'bg-gray-800'} rounded-lg p-3`}>
        <div className="flex justify-between items-baseline gap-2 mb-1">
          <span className={`font-semibold ${isCurrentUser ? 'text-purple-100' : 'text-purple-300'} text-sm`}>
            {msg.senderName}
            {isCurrentUser && <span className="text-yellow-300 text-xs ml-1">(You)</span>}
          </span>
          <span className="text-gray-400 text-xs">{msg.timestamp?.toLocaleTimeString()}</span>
        </div>
        <p className={`text-sm ${isCurrentUser ? 'text-white' : 'text-gray-200'}`}>{msg.content}</p>
      </div>
    </div>
  );
}
