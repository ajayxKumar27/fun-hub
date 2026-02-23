import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import { SOCKET_SERVER_URL } from '../config/api';

// ============================================================================
// useSocket Custom Hook
// Manages Socket.io connection and event handling
// ============================================================================

export function useSocket() {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [socketId, setSocketId] = useState(null);

  useEffect(() => {
    // Create socket connection
    socketRef.current = io(SOCKET_SERVER_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      transports: ['websocket', 'polling'],
    });

    const socket = socketRef.current;

    // Connection event
    socket.on('connect', () => {
      console.log('✓ Socket.io connected:', socket.id);
      setIsConnected(true);
    });

    // Disconnection event
    socket.on('disconnect', () => {
      console.log('✗ Socket.io disconnected');
      setIsConnected(false);
    });

    // Connection response
    socket.on('connection_response', (data) => {
      console.log('✓ Connected to server:', data);
      setSocketId(data.socketId);
    });

    // Connection error
    socket.on('connect_error', (error) => {
      console.error('✗ Connection error:', error);
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, []);

  return { socketRef, isConnected, socketId };
}
