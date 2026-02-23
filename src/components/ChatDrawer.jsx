import React, { useEffect, useRef } from 'react';

// ============================================================================
// Chat Drawer Component
// Collapsible chat panel for messaging
// ============================================================================

export function ChatDrawer({ 
  isOpen, 
  onToggle, 
  messages, 
  messageInput, 
  setMessageInput, 
  onSendMessage,
  socketId,
  playerName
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
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={onToggle}
        className={`fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full shadow-lg transition-all transform ${
          isOpen
            ? 'bg-red-600 hover:bg-red-700'
            : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700'
        }`}
        title={isOpen ? 'Close chat' : 'Open chat'}
      >
        <span className="text-2xl">{isOpen ? '✕' : '💬'}</span>
      </button>

      {/* Chat Drawer */}
      <div
        className={`fixed inset-0 z-20 transition-all duration-300 pointer-events-none ${
          isOpen ? 'pointer-events-auto' : ''
        }`}
      >
        {/* Backdrop */}
        {isOpen && (
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={onToggle}
          />
        )}

        {/* Chat Panel */}
        <div
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-96 bg-black bg-opacity-95 border-l border-purple-500 flex flex-col transform transition-transform duration-300 ${
            isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Header */}
          <div className="p-4 border-b border-purple-500 flex-shrink-0">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">💬 Room Chat</h3>
              <button
                onClick={onToggle}
                className="text-gray-400 hover:text-white text-xl transition"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <p className="text-gray-500 text-center text-sm">No messages yet</p>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <MessageBubble key={idx} msg={msg} socketId={socketId} />
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-purple-500 flex gap-2 flex-shrink-0">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type a message..."
              maxLength="500"
              className="flex-1 px-3 py-2 bg-gray-900 border border-purple-400 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition text-sm"
            />
            <button
              type="submit"
              disabled={!messageInput.trim()}
              className="px-3 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

// Message Bubble Component
function MessageBubble({ msg, socketId }) {
  if (msg.type === 'system') {
    return (
      <div className="bg-blue-900 bg-opacity-30 border-l-4 border-blue-500 p-2 rounded">
        <p className="text-blue-300 text-xs">{msg.content}</p>
      </div>
    );
  }

  const isCurrentUser = msg.senderId === socketId;

  return (
    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs ${isCurrentUser ? 'bg-purple-600' : 'bg-gray-800'} rounded-lg p-2`}>
        <div className="flex justify-between items-baseline gap-2 mb-1">
          <span className={`font-semibold ${isCurrentUser ? 'text-purple-100' : 'text-purple-300'} text-xs`}>
            {msg.senderName}
          </span>
          <span className="text-gray-400 text-xs">{msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <p className={`text-xs ${isCurrentUser ? 'text-white' : 'text-gray-200'}`}>{msg.content}</p>
      </div>
    </div>
  );
}
