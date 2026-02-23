import React, { useState, useCallback, useEffect } from 'react';
import { useSocket } from './hooks/useSocket';
import { Header } from './components/Header';
import { ChatPanel } from './components/ChatPanel';
import { GameSelector } from './components/GameSelector';
import { TicTacToe } from './components/TicTacToe';
import { ChatRoom } from './components/ChatRoom';
import { ChatDrawer } from './components/ChatDrawer';
import { UserService } from './services/userService';
import './styles/index.css';

// ============================================================================
// Main App Component
// Real-time multiplayer gaming hub
// ============================================================================

function App() {
  // ========================================================================
  // Socket Connection Setup
  // ========================================================================

  const { socketRef, isConnected, socketId } = useSocket();

  // ========================================================================
  // State Management
  // ========================================================================

  // Get saved data from localStorage or initialize
  const savedUser = UserService.getSavedUser();
  const savedRoom = UserService.getSavedRoom();

  // Room and player state
  const [roomId, setRoomId] = useState(savedRoom?.roomId || '');
  const [playerName, setPlayerName] = useState(savedUser?.name || '');
  const [userId, setUserId] = useState(savedUser?.uid || UserService.getOrCreateUID());
  const [currentRoom, setCurrentRoom] = useState(null);
  const [roomPlayers, setRoomPlayers] = useState([]);

  // Chat state
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');

  // Game state
  const [selectedGame, setSelectedGame] = useState(null); // null | 'tictactoe' | 'chat'
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);

  // UI state
  const [statusMessage, setStatusMessage] = useState('');

  // ========================================================================
  // Initialize User on Mount
  // ========================================================================

  useEffect(() => {
    // Save user data whenever name changes
    if (playerName.trim()) {
      UserService.saveUser({
        uid: userId,
        name: playerName,
        lastUpdated: new Date().toISOString(),
      });
    }
  }, [playerName, userId]);

  // Save room data whenever it changes
  useEffect(() => {
    if (roomId.trim()) {
      UserService.saveRoom({
        roomId,
        joinedAt: new Date().toISOString(),
      });
    }
  }, [roomId]);

  // ========================================================================
  // Auto-join from localStorage if data exists
  // ========================================================================

  useEffect(() => {
    if (isConnected && !currentRoom && socketRef.current) {
      const savedRoom = UserService.getSavedRoom();
      const savedUser = UserService.getSavedUser();
      
      if (savedRoom?.roomId && savedUser?.name) {
        console.log('🔄 Auto-joining from localStorage:', savedRoom.roomId);
        // Auto-join the saved room
        socketRef.current.emit('join_room', {
          roomId: savedRoom.roomId.trim(),
          playerName: savedUser.name.trim(),
        });
      }
    }
  }, [isConnected, currentRoom]);

  // ========================================================================
  // Socket Event Handlers Setup
  // ========================================================================

  React.useEffect(() => {
    if (!socketRef.current) return;

    const socket = socketRef.current;

    // ====================================================================
    // Join Room Response
    // ====================================================================

    const handleJoinRoomResponse = (data) => {
      if (data.status === 'success') {
        console.log('✓ Successfully joined room:', data);
        setCurrentRoom(data.roomId);
        setRoomPlayers(data.players);
        setStatusMessage(`Joined room: ${data.roomId}`);
        setMessages([{ type: 'system', content: `You joined room ${data.roomId}` }]);
        
        // Save to localStorage
        UserService.saveRoom({
          roomId: data.roomId,
          playerName: playerName,
          joinedAt: new Date().toISOString(),
        });
      } else {
        console.error('✗ Failed to join room:', data.message);
        setStatusMessage(`Error: ${data.message}`);
      }
    };

    // ====================================================================
    // Player Joined Event
    // ====================================================================

    const handlePlayerJoined = (data) => {
      console.log('✓ New player joined:', data);
      setRoomPlayers(data.players);
      setMessages((prev) => [
        ...prev,
        {
          type: 'system',
          content: data.message,
          playerCount: data.playerCount,
        },
      ]);
    };

    // ====================================================================
    // Receive Message Event
    // ====================================================================

    const handleReceiveMessage = (data) => {
      console.log('✓ New message received:', data);
      setMessages((prev) => [
        ...prev,
        {
          type: 'chat',
          senderId: data.senderId,
          senderName: data.senderName,
          content: data.content,
          timestamp: new Date(data.timestamp),
        },
      ]);
    };

    // ====================================================================
    // Player Left Event
    // ====================================================================

    const handlePlayerLeft = (data) => {
      console.log('✓ Player left:', data);
      setRoomPlayers(data.players);
      setMessages((prev) => [
        ...prev,
        {
          type: 'system',
          content: data.message,
          playerCount: data.playerCount,
        },
      ]);
    };

    // ====================================================================
    // Leave Room Response
    // ====================================================================

    const handleLeaveRoomResponse = (data) => {
      if (data.status === 'success') {
        console.log('✓ Successfully left room:', data);
        setCurrentRoom(null);
        setRoomPlayers([]);
        setMessages([]);
        setStatusMessage(data.message);
        
        // Clear from localStorage
        UserService.clearRoom();
      } else {
        console.error('✗ Failed to leave room:', data.message);
        setStatusMessage(`Error: ${data.message}`);
      }
    };

    // Register listeners
    socket.on('join_room_response', handleJoinRoomResponse);
    socket.on('player_joined', handlePlayerJoined);
    socket.on('receive_message', handleReceiveMessage);
    socket.on('player_left', handlePlayerLeft);
    socket.on('leave_room_response', handleLeaveRoomResponse);

    // Cleanup listeners on unmount
    return () => {
      socket.off('join_room_response', handleJoinRoomResponse);
      socket.off('player_joined', handlePlayerJoined);
      socket.off('receive_message', handleReceiveMessage);
      socket.off('player_left', handlePlayerLeft);
      socket.off('leave_room_response', handleLeaveRoomResponse);
    };
  }, []);

  // ========================================================================
  // Event Handlers
  // ========================================================================

  // Handle joining a room
  const handleJoinRoom = useCallback(() => {
    if (!roomId.trim() || !playerName.trim()) {
      setStatusMessage('Please enter both room ID and player name');
      return;
    }

    if (!socketRef.current?.connected) {
      setStatusMessage('Not connected to server');
      return;
    }

    console.log('📤 Emitting join_room event:', { roomId, playerName });

    socketRef.current.emit('join_room', {
      roomId: roomId.trim(),
      playerName: playerName.trim(),
    });
  }, [roomId, playerName]);

  // Handle sending a message
  const handleSendMessage = useCallback(() => {
    if (!messageInput.trim()) {
      return;
    }

    if (!currentRoom) {
      setStatusMessage('You need to join a room first');
      return;
    }

    console.log('📤 Emitting send_message event:', { roomId: currentRoom, message: messageInput });

    socketRef.current.emit('send_message', {
      roomId: currentRoom,
      playerName: playerName.trim(),
      message: messageInput.trim(),
    });

    setMessageInput('');
  }, [messageInput, currentRoom, playerName]);

  // Handle leaving a room
  const handleLeaveRoom = useCallback(() => {
    if (!currentRoom) return;

    console.log('📤 Emitting leave_room event:', { roomId: currentRoom });

    socketRef.current.emit('leave_room', {
      roomId: currentRoom,
      playerName: playerName.trim(),
    });

    // Reset game selection when leaving room
    setSelectedGame(null);
  }, [currentRoom, playerName]);

  // ========================================================================
  // Render
  // ========================================================================

  return (
    <div className="h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black flex flex-col overflow-hidden">
      {/* Header */}
      <Header 
        isConnected={isConnected} 
        socketId={socketId} 
        currentRoom={currentRoom}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex">
        {/* Main Game/Chat Area - Full width */}
        <div className="w-full h-full">
          {/* Before joining room - show join form */}
          {!currentRoom ? (
            <ChatPanel
              roomId={roomId}
              setRoomId={setRoomId}
              playerName={playerName}
              setPlayerName={setPlayerName}
              messages={messages}
              messageInput={messageInput}
              setMessageInput={setMessageInput}
              currentRoom={currentRoom}
              onSendMessage={handleSendMessage}
              onJoinRoom={handleJoinRoom}
              socketId={socketId}
              isConnected={isConnected}
            />
          ) : !selectedGame ? (
            /* After joining room - show game selection */
            <GameSelector 
              onSelectGame={setSelectedGame}
              roomPlayers={roomPlayers}
              currentRoom={currentRoom}
              onLeaveRoom={handleLeaveRoom}
            />
          ) : selectedGame === 'tictactoe' ? (
            /* Tic-Tac-Toe Game */
            <TicTacToe
              socketRef={socketRef}
              currentRoom={currentRoom}
              playerName={playerName}
              roomPlayers={roomPlayers}
              socketId={socketId}
              onLeaveRoom={handleLeaveRoom}
            />
          ) : selectedGame === 'chat' ? (
            /* Chat Room */
            <ChatRoom
              messages={messages}
              messageInput={messageInput}
              setMessageInput={setMessageInput}
              onSendMessage={handleSendMessage}
              currentRoom={currentRoom}
              roomPlayers={roomPlayers}
              playerName={playerName}
              socketId={socketId}
              onLeaveRoom={handleLeaveRoom}
              onBack={() => setSelectedGame(null)}
            />
          ) : null}
        </div>
      </main>

      {/* Chat Drawer - Always available when in game (except for chat itself) */}
      {currentRoom && selectedGame && selectedGame !== 'chat' && (
        <ChatDrawer
          isOpen={chatDrawerOpen}
          onToggle={() => setChatDrawerOpen(!chatDrawerOpen)}
          messages={messages}
          messageInput={messageInput}
          setMessageInput={setMessageInput}
          onSendMessage={handleSendMessage}
          socketId={socketId}
          playerName={playerName}
        />
      )}
    </div>
  );
}

export default App;
