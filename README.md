# Gaming Frontend

React + Vite frontend for real-time multiplayer gaming application.

## Features

- React 18 with Vite for fast development
- Tailwind CSS for responsive UI
- Socket.io client for real-time communication
- Modern component-based architecture
- Mobile-first responsive design
- Real-time chat messaging
- Player presence tracking

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

This will start the Vite dev server on `http://localhost:5173`

## Build for Production

```bash
npm run build
```

## Project Structure

```
Gaming_Frontend/
├── src/
│   ├── components/
│   │   ├── Header.jsx           # App header with status
│   │   ├── ConnectionStatus.jsx # Connection indicator
│   │   ├── JoinRoomPanel.jsx    # Room joining UI
│   │   └── ChatPanel.jsx        # Chat messaging UI
│   ├── hooks/
│   │   └── useSocket.js         # Socket.io hook
│   ├── styles/
│   │   └── index.css            # Tailwind and custom styles
│   ├── App.jsx                  # Main app component
│   └── main.jsx                 # React root entry point
├── index.html                   # HTML entry point
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # Tailwind CSS config
├── postcss.config.js            # PostCSS config
├── package.json                 # Dependencies
└── README.md
```

## Socket.io Events

### Emitted (Client → Server)
- `join_room` - Join a specific game room
- `send_message` - Send chat message to room
- `leave_room` - Leave current room

### Listened (Server → Client)
- `connection_response` - Connection confirmed
- `join_room_response` - Room join result
- `player_joined` - Player joined room (broadcast)
- `receive_message` - Incoming message (broadcast)
- `player_left` - Player left room (broadcast)
- `leave_room_response` - Room leave result

## Environment

- **Node**: >= 16.x
- **npm**: >= 8.x
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:5173

## Tips

- Keep the backend running on port 5000
- Frontend automatically opens in browser on `npm run dev`
- Check browser console for Socket.io event logs
- Tailwind classes are hot-reloaded during development

## License

ISC
