import React from 'react';

// ============================================================================
// Connection Status Indicator Component
// Displays real-time connection status
// ============================================================================

export function ConnectionStatus({ isConnected, socketId }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-3 h-3 rounded-full ${
          isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
        }`}
      />
      <span className={`text-sm font-medium ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
        {isConnected ? 'Connected' : 'Disconnected'}
      </span>
      {isConnected && socketId && (
        <span className="text-xs text-gray-400 hidden sm:inline">({socketId.slice(0, 8)}...)</span>
      )}
    </div>
  );
}
