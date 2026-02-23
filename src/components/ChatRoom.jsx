import React, { useEffect, useRef } from 'react';

// ============================================================================
// Chat Room Component
// Full-screen chat interface for room communication
// ============================================================================

export function ChatRoom({ 
  messages, 
  messageInput, 
  setMessageInput, 
  onSendMessage,
  currentRoom,
  roomPlayers,
  playerName,
  socketId,
  onLeaveRoom,
  onBack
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

  return (
    <div className="h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-black flex flex-col">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-purple-500 flex justify-between items-start flex-shrink-0">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">💬 Room Chat</h2>
          <p className="text-gray-400 text-sm">Room: <span className="text-purple-400 font-semibold">{currentRoom}</span></p>
          <p className="text-gray-400 text-sm">Players: {roomPlayers.length}</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={onBack}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition"
          >
            ← Back
          </button>
          <button
            onClick={onLeaveRoom}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition"
          >
            Leave Room
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-3">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-gray-500 text-center">No messages yet. Start the conversation!</p>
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

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 border-t border-purple-500 flex gap-2 flex-shrink-0">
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
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-lg hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Send
        </button>
      </form>

      {/* Players List */}
      <div className="px-4 sm:px-6 pb-4 border-t border-purple-500 flex-shrink-0">
        <p className="text-gray-400 text-xs mb-2">Players in room:</p>
        <div className="flex flex-wrap gap-2">
          {roomPlayers.map((player, idx) => (
            <div
              key={idx}
              className={`px-3 py-1 rounded-full text-white text-sm ${
                player.socketId === socketId 
                  ? 'bg-green-600' 
                  : 'bg-purple-600'
              }`}
            >
              {player.name}
              {player.socketId === socketId ? <span className="ml-1">👤</span> : ''}
            </div>
          ))}
        </div>
      </div>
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
      <div className={`max-w-xs lg:max-w-md ${isCurrentUser ? 'bg-purple-600' : 'bg-gray-800'} rounded-lg p-3`}>
        <div className="flex justify-between items-baseline gap-2 mb-1">
          <span className={`font-semibold ${isCurrentUser ? 'text-purple-100' : 'text-purple-300'} text-sm`}>
            {msg.senderName}
          </span>
          <span className="text-gray-400 text-xs">{msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <p className={`text-sm ${isCurrentUser ? 'text-white' : 'text-gray-200'}`}>{msg.content}</p>
      </div>
    </div>
  );
}
