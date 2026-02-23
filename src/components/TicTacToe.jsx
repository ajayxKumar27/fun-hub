import React, { useState, useEffect } from 'react';

// ============================================================================
// Winning Line SVG Component
// Renders a line through winning cells with animation
// ============================================================================
function WinningLine({ cellIndices }) {
  // Board and cell size
  const boardSize = 320;
  const cellSize = 80;
  const gap = 0;
  const lineWidth = 16;
  const lineColor = '#FFD600'; // bright yellow

  // Corner coordinates for each cell
  const getCellCorner = (index, which) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    // which: 'start' or 'end'
    // For diagonal, use top-left for start, bottom-right for end
    // For vertical/horizontal, use left/right or top/bottom
    if (which === 'start') {
      return {
        x: col * cellSize + 8,
        y: row * cellSize + 8,
      };
    } else {
      return {
        x: (col + 1) * cellSize - 8,
        y: (row + 1) * cellSize - 8,
      };
    }
  };

  // Determine line orientation
  let start, end;
  if (cellIndices[0] === 0 && cellIndices[2] === 8) {
    // Diagonal top-left to bottom-right
    start = getCellCorner(0, 'start');
    end = getCellCorner(8, 'end');
  } else if (cellIndices[0] === 2 && cellIndices[2] === 6) {
    // Diagonal top-right to bottom-left
    start = { x: (2 + 1) * cellSize - 8, y: 8 };
    end = { x: 8, y: (2 + 1) * cellSize - 8 };
  } else if (cellIndices[0] % 3 === cellIndices[2] % 3) {
    // Vertical
    start = getCellCorner(cellIndices[0], 'start');
    end = getCellCorner(cellIndices[2], 'end');
  } else {
    // Horizontal
    start = getCellCorner(cellIndices[0], 'start');
    end = getCellCorner(cellIndices[2], 'end');
  }

  return (
    <line
      x1={start.x}
      y1={start.y}
      x2={end.x}
      y2={end.y}
      stroke={lineColor}
      strokeWidth={lineWidth}
      strokeLinecap="round"
      style={{
        filter: 'drop-shadow(0 0 16px #FFD600) drop-shadow(0 0 32px #FFD600)',
        opacity: 0.95,
        transition: 'all 0.2s',
      }}
    />
  );
}

// ============================================================================
// Tic-Tac-Toe Game Component
// Two player tic-tac-toe game with Socket.io synchronization
// ============================================================================
export function TicTacToe({ socketRef, currentRoom, playerName, roomPlayers, socketId, onLeaveRoom }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [playerSymbol, setPlayerSymbol] = useState(null);
  const [opponentSymbol, setOpponentSymbol] = useState(null);
  const [waitingForMove, setWaitingForMove] = useState(false);
  const [gameStatus, setGameStatus] = useState('waiting');
  const [gameInitialized, setGameInitialized] = useState(false);
  const [playerWins, setPlayerWins] = useState(0);
  const [opponentWins, setOpponentWins] = useState(0);
  const [opponentName, setOpponentName] = useState('');
  const [winningLine, setWinningLine] = useState(null);

  // Determine whose turn it is based on board state
  const getIsXTurn = (boardState) => {
    const xCount = boardState.filter(cell => cell === 'X').length;
    const oCount = boardState.filter(cell => cell === 'O').length;
    return xCount === oCount; // X goes first, so if counts equal, it's X's turn
  };

  // Determine winning combination and return both winner and line
  const calculateWinnerWithLine = (squares) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (let line of lines) {
      const [a, b, c] = line;
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line };
      }
    }
    return { winner: null, line: null };
  };

  // Determine winning combination (for backward compatibility)
  const calculateWinner = (squares) => {
    const { winner } = calculateWinnerWithLine(squares);
    return winner;
  };

  // Initialize game
  useEffect(() => {
    if (!socketRef.current) return;

    const socket = socketRef.current;

    // Listen for game start
    socket.on('game_start', (data) => {
      console.log('🎮 Game started:', data);
      setPlayerSymbol(data.playerSymbol);
      setOpponentSymbol(data.playerSymbol === 'X' ? 'O' : 'X');
      setGameStatus('playing');
      // Store opponent name
      const opponent = data.players.find(p => p.socketId !== socketId);
      if (opponent) {
        setOpponentName(opponent.name);
      }
    });

    // Listen for opponent move
    socket.on('game_move', (data) => {
      console.log('📍 Opponent moved:', data);
      setBoard(data.board);
      
      const { winner, line } = calculateWinnerWithLine(data.board);
      if (winner) {
        setWinner(winner);
        setWinningLine(line);
        setGameOver(true);
        setGameStatus('finished');
      } else if (data.board.every((cell) => cell !== null)) {
        setGameOver(true);
        setGameStatus('draw');
      }
      setWaitingForMove(false);
    });

    // Listen for game reset
    socket.on('game_reset', () => {
      console.log('🔄 Game reset');
      resetGame();
    });

    return () => {
      socket.off('game_start');
      socket.off('game_move');
      socket.off('game_reset');
    };
  }, []);

  // Send initial game start event (only once)
  useEffect(() => {
    if (!gameInitialized && gameStatus === 'waiting' && socketRef.current && currentRoom) {
      console.log('📤 Emitting game_start for first time');
      socketRef.current.emit('game_start', {
        roomId: currentRoom,
        playerName,
        gameType: 'tictactoe',
      });
      setGameInitialized(true);
    }
  }, [currentRoom, gameStatus, gameInitialized]);

  const handleClick = (index) => {
    if (board[index] || gameOver || !playerSymbol || waitingForMove) return;
    
    // Determine if it's the current player's turn
    const isXTurn = getIsXTurn(board);
    const isMyTurn = (playerSymbol === 'X' && isXTurn) || (playerSymbol === 'O' && !isXTurn);
    
    if (!isMyTurn) {
      console.log('Not your turn yet!');
      return;
    }

    const newBoard = [...board];
    newBoard[index] = playerSymbol;
    setBoard(newBoard);

    const { winner, line } = calculateWinnerWithLine(newBoard);
    if (winner) {
      setWinner(winner);
      setWinningLine(line);
      setGameOver(true);
      setGameStatus('finished');
      // Update win count
      if (winner === playerSymbol) {
        setPlayerWins(prev => prev + 1);
      } else {
        setOpponentWins(prev => prev + 1);
      }
    } else if (newBoard.every((cell) => cell !== null)) {
      setGameOver(true);
      setGameStatus('draw');
    }

    setWaitingForMove(true);

    // Emit move to opponent
    socketRef.current.emit('game_move', {
      roomId: currentRoom,
      playerName,
      playerSymbol,
      board: newBoard,
    });
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setGameOver(false);
    setWinner(null);
    setWinningLine(null);
    setGameStatus('waiting');
    setWaitingForMove(false);
    setGameInitialized(false);
  };

  const handleReset = () => {
    resetGame();
    socketRef.current.emit('game_reset', {
      roomId: currentRoom,
      playerName,
    });
  };

  const getStatusMessage = () => {
    if (gameStatus === 'waiting') return '⏳ Waiting for opponent...';
    if (gameStatus === 'finished') {
      return winner === playerSymbol ? '🎉 You won!' : '😢 You lost!';
    }
    if (gameStatus === 'draw') return '🤝 It\'s a draw!';
    if (waitingForMove) return '⏳ Waiting for opponent...';
    
    const isXTurn = getIsXTurn(board);
    const isMyTurn = (playerSymbol === 'X' && isXTurn) || (playerSymbol === 'O' && !isXTurn);
    return isMyTurn ? '🎮 Your turn' : '⏳ Opponent\'s turn';
  };

  const isMyTurn = () => {
    const isXTurn = getIsXTurn(board);
    return (playerSymbol === 'X' && isXTurn) || (playerSymbol === 'O' && !isXTurn);
  };

  return (
    <div className="h-full bg-gradient-to-b from-blue-900 via-indigo-900 to-blue-950 flex flex-col relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
      <div className="absolute top-1/3 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>

      {/* Top Player Cards */}
      <div className="flex justify-between items-center p-6 gap-4 z-10">
        {/* Player 1 (Me) */}
        <div className={`flex-1 rounded-xl p-4 border-2 backdrop-blur-sm transition-all ${playerSymbol === 'X' ? 'border-blue-400 bg-blue-500/10 shadow-lg shadow-blue-500/50' : 'border-blue-400/50 bg-blue-500/5'}`}>
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 mx-auto mb-2 flex items-center justify-center text-xl font-bold">👤</div>
            <p className="text-white font-bold text-sm truncate">{playerName}</p>
            <p className={`text-3xl font-black my-2 ${playerSymbol === 'X' ? 'text-blue-300' : 'text-blue-400'}`}>{playerSymbol || '?'}</p>
            <p className="text-yellow-300 font-bold text-sm">{playerWins} wins</p>
          </div>
        </div>

        {/* VS Badge */}
        <div className="flex flex-col items-center gap-2 z-20">
          <div className="text-yellow-300 font-black text-2xl">⚡</div>
          <p className="text-white font-bold text-xs">VS</p>
          <div className="text-yellow-300 font-black text-2xl">⚡</div>
        </div>

        {/* Player 2 (Opponent) */}
        <div className={`flex-1 rounded-xl p-4 border-2 backdrop-blur-sm transition-all ${playerSymbol === 'O' ? 'border-red-400 bg-red-500/10 shadow-lg shadow-red-500/50' : 'border-red-400/50 bg-red-500/5'}`}>
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-400 to-pink-400 mx-auto mb-2 flex items-center justify-center text-xl font-bold">👤</div>
            <p className="text-white font-bold text-sm truncate">{opponentName || 'Opponent'}</p>
            <p className={`text-3xl font-black my-2 ${playerSymbol === 'O' ? 'text-red-300' : 'text-red-400'}`}>{opponentSymbol || '?'}</p>
            <p className="text-yellow-300 font-bold text-sm">{opponentWins} wins</p>
          </div>
        </div>
      </div>

      {/* Turn Indicator */}
      {gameStatus === 'playing' && (
        <div className="text-center py-2">
          <p className="text-yellow-300 font-bold text-lg">
            {isMyTurn() ? '⭕ Your Turn' : '⏳ Opponent\'s Turn'}
          </p>
        </div>
      )}

      {/* Game Board */}
      <div className="flex-1 flex items-center justify-center px-4 z-10">
        <div className="relative">
          {/* Board Container */}
          <div 
            className="relative bg-gradient-to-br from-indigo-900/40 to-blue-900/40 backdrop-blur-sm p-6 rounded-2xl border-2 border-cyan-400/50"
            style={{
              width: '320px',
              height: '320px',
              boxShadow: '0 0 40px rgba(34, 211, 238, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
            }}
          >
            {/* Grid */}
            <div className="grid grid-cols-3 gap-3 h-full">
              {board.map((cell, index) => {
                const isWinningCell = winningLine?.includes(index) && gameStatus === 'finished';
                const isDisabled = gameStatus === 'waiting' || gameOver || waitingForMove || !isMyTurn();
                // Consistent cell style for all states
                let cellStyle = 'relative rounded-xl font-black font-mono transition-all duration-200 transform border-2 overflow-hidden group outline-none shadow-lg';
                // Add fixed size and font
                cellStyle += ' w-[80px] h-[80px] text-[2.75rem] flex items-center justify-center';
                let colorStyle = 'bg-gradient-to-br from-blue-900 to-indigo-900 border-cyan-400 text-white';
                if (cell === 'X') {
                  colorStyle = 'bg-gradient-to-br from-red-600 to-red-500 border-red-400 text-white shadow-red-500/40';
                } else if (cell === 'O') {
                  colorStyle = 'bg-gradient-to-br from-blue-600 to-cyan-500 border-cyan-400 text-white shadow-cyan-500/40';
                } else if (isDisabled) {
                  colorStyle = 'bg-gradient-to-br from-blue-900 to-indigo-900 border-cyan-400/40 text-gray-400 opacity-70 cursor-not-allowed';
                } else {
                  colorStyle = 'bg-gradient-to-br from-blue-900 to-indigo-900 border-cyan-400 text-white hover:border-cyan-300 hover:shadow-cyan-500/40 hover:scale-105 active:scale-95 cursor-pointer';
                }
                if (isWinningCell) {
                  colorStyle += ' ring-2 ring-yellow-300 ring-offset-2 ring-offset-blue-900 scale-105';
                }
                return (
                  <button
                    key={index}
                    onClick={() => handleClick(index)}
                    disabled={isDisabled}
                    className={`${cellStyle} ${colorStyle}`}
                  >
                    {cell}
                    {isWinningCell && (
                      <div className="absolute inset-0 bg-yellow-300/10 animate-pulse rounded-xi"></div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Winning Line Overlay */}
            {winningLine && gameStatus === 'finished' && (
              <svg
                className="absolute inset-0 pointer-events-none rounded-2xl"
                width="320"
                height="320"
                viewBox="0 0 320 320"
                style={{
                  top: 0,
                  left: 0,
                }}
              >
                <style>{`
                  @keyframes strokeAnimation {
                    from {
                      stroke-dashoffset: var(--length);
                    }
                    to {
                      stroke-dashoffset: 0;
                    }
                  }
                `}</style>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex justify-between items-center p-6 z-10">
        {/* Back Button */}
        <button
          onClick={onLeaveRoom}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 text-white font-bold text-xl transition transform hover:scale-110 active:scale-95 flex items-center justify-center shadow-lg hover:shadow-xl border border-gray-600/50"
          title="Back"
        >
          ←
        </button>

        {/* Center: Game Status or Actions */}
        <div className="flex-1 text-center">
          {gameStatus === 'finished' && (
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-lg transition transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
            >
              🔄 Play Again
            </button>
          )}
          {gameStatus === 'draw' && (
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white font-bold rounded-lg transition transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
            >
              🔄 Try Again
            </button>
          )}
        </div>

        {/* Pause Button */}
        <button
          className="w-12 h-12 rounded-full bg-gradient-to-br from-red-700 to-red-800 hover:from-red-600 hover:to-red-700 text-white font-bold text-xl transition transform hover:scale-110 active:scale-95 flex items-center justify-center shadow-lg hover:shadow-xl border border-red-600/50"
          title="Pause"
        >
          ⏸
        </button>
      </div>
    </div>
  );
}
