// ============================================================================
// App Configuration
// Switch between localhost and local network IP for mobile development
// ============================================================================

const MOBILE_IP = '192.168.0.4'; // Change this to your actual IP
const LOCAL_PORT = 5000;
const RENDER_BACKEND_URL = 'https://fun-hub-backend.onrender.com';

// Detect if running on mobile/network or localhost
const getServerURL = () => {
  const hostname = window.location.hostname;
  
  // Only use localhost when explicitly on localhost or 127.0.0.1
  // Otherwise use Render backend for all other environments (production, deployed, etc.)
 /*  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `http://localhost:${LOCAL_PORT}`;
  }
   */
  // Default to Render backend for all other cases (deployed frontend, mobile, network)
  return RENDER_BACKEND_URL;
};

export const SOCKET_SERVER_URL = getServerURL();
export const MOBILE_IP_ADDRESS = MOBILE_IP;

/* console.log('🔗 Socket.io Server URL:', SOCKET_SERVER_URL);
console.log('📱 Access from mobile:', `http://${MOBILE_IP}:5173`);
 */