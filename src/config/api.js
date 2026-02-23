// ============================================================================
// App Configuration
// Switch between localhost and local network IP for mobile development
// ============================================================================

const MOBILE_IP = '192.168.0.4'; // Change this to your actual IP
const LOCAL_PORT = 5000;

// Detect if running on mobile/network or localhost
const getServerURL = () => {
  const hostname = window.location.hostname;
  
  // If accessing from 192.168.x.x, use that IP for Socket.io server
  if (hostname.includes('192.168') || hostname.includes('10.0')) {
    return `http://${hostname}:${LOCAL_PORT}`;
  }
  
  // If accessing from localhost, use localhost for Socket.io
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `http://localhost:${LOCAL_PORT}`;
  }
  
  // Default fallback
  return `http://localhost:${LOCAL_PORT}`;
};

export const SOCKET_SERVER_URL = getServerURL();
export const MOBILE_IP_ADDRESS = MOBILE_IP;

console.log('🔗 Socket.io Server URL:', SOCKET_SERVER_URL);
console.log('📱 Access from mobile:', `http://${MOBILE_IP}:5173`);
