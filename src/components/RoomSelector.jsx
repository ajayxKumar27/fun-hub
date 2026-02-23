import React, { useState } from 'react';
import { generateRoomNames, generateUniqueRoomName } from '../utils/roomNames';

// ============================================================================
// Room Selector Component
// Displays available room names and allows user to select one
// ============================================================================

export function RoomSelector({ onSelectRoom, isConnected }) {
  const [availableRooms] = useState(() => generateRoomNames(3));
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const handleSelectRoom = (roomName) => {
    onSelectRoom(roomName);
  };

  const handleCreateNew = () => {
    const newRoomName = generateUniqueRoomName();
    onSelectRoom(newRoomName);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <label className="block text-gray-300 text-sm font-medium mb-3">Select a Room</label>
        <p className="text-gray-400 text-xs mb-4">Choose an existing room or create a new one</p>
      </div>

      {/* Available Rooms Grid */}
      <div className="grid grid-cols-3 gap-2">
        {availableRooms.map((room) => (
          <button
            key={room}
            onClick={() => handleSelectRoom(room)}
            className="px-3 py-2 bg-gray-800 border border-purple-400 rounded-lg text-white text-sm font-semibold hover:bg-purple-600 hover:border-purple-300 transition transform hover:scale-110 active:scale-95"
          >
            {room}
          </button>
        ))}
      </div>

      {/* Create New Room */}
      <div className="flex gap-2">
        <button
          onClick={handleCreateNew}
          className="flex-1 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-lg hover:from-green-700 hover:to-emerald-700 transition"
        >
          ✨ Create New Room
        </button>
      </div>
    </div>
  );
}
