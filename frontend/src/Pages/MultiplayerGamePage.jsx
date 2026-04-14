import React, { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../hooks/useSocket';
import MonacoEditor from 'react-monaco-editor';
import Navbar from '../components/Navbar';
import {
  Send, Users, Activity, Copy, Check, Trophy, Loader2, Play,
  X, Clock, Swords, Plus, ArrowRight, ChevronDown, Zap, Code2, LogIn
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import {
  setRoomInfo, updateRoom, addChatMessage, updateCode,
  setLanguage, setSubmissionResult, setWinner, resetGame
} from '../store/slices/gameSlice';
import axiosClient from '../utils/axiosClient';
import { toast } from 'sonner';

/* ── Sub-components ── */

function GlassCard({ children, className = '', style = {} }) {
  return (
    <div className={`rounded-2xl ${className}`}
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', ...style }}>
      {children}
    </div>
  );
}

function SectionHeader({ icon: Icon, title, subtitle, color = '#6366f1', action }) {
  return (
    <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl" style={{ background: `${color}15` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#f0f0f5]">{title}</h3>
          {subtitle && <p className="text-xs text-[#555566]">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

function PlayerRow({ participant, isHost, isCurrent, hostId }) {
  const isPlayerHost = participant.user?._id === hostId;
  const statusColors = {
    Ready: '#6366f1', Playing: '#f59e0b', Finished: '#22c55e'
  };
  const color = statusColors[participant.status] || '#555566';

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${isCurrent ? '' : ''}`}
      style={{ background: isCurrent ? 'rgba(99,102,241,0.06)' : 'rgba(255,255,255,0.02)', border: `1px solid ${isCurrent ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.04)'}` }}>
      <img
        src={participant.user?.avatar || `https://ui-avatars.com/api/?name=${participant.user?.username || 'U'}&background=6366f1&color=fff&size=32`}
        alt="" className="w-8 h-8 rounded-lg object-cover"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-[#f0f0f5] truncate">
            {participant.user?.username || participant.user?.firstName || 'Player'}
          </span>
          {isPlayerHost && (
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>Host</span>
          )}
          {isCurrent && (
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}>You</span>
          )}
        </div>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color }}>
        {participant.status}
      </span>
    </div>
  );
}

/* ── Main Page ── */

const MultiplayerGamePage = () => {
  const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
  const { socket, isConnected, connect, disconnect, emit: socketEmit } = useSocket(socketUrl);
  const dispatch = useDispatch();
  const { roomId, room, code, language, chatMessages, participants, status, winner, submissionResult } = useSelector(state => state.game);
  const currentUser = useSelector(state => state.auth.user);

  const [view, setView] = useState('lobby');
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [problems, setProblems] = useState([]);
  const [selectedProblemId, setSelectedProblemId] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(4);
  const [timeLimit, setTimeLimit] = useState(30);
  const [createLoading, setCreateLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [availableRooms, setAvailableRooms] = useState([]);

  // Scroll to top on mount
  useEffect(() => { window.scrollTo(0, 0); }, []);

  // Fetch problems and rooms
  useEffect(() => {
    const fetchProblems = async () => {
      try { const res = await axiosClient.get('/problem/getAllProblem'); setProblems(res.data); } catch { }
    };
    const fetchRooms = async () => {
      try { const res = await axiosClient.get('/api/rooms', { params: { status: 'Waiting' } }); setAvailableRooms(res.data.rooms); } catch { }
    };
    fetchProblems();
    fetchRooms();
  }, []);

  // Socket events
  useEffect(() => {
    if (!socket || !roomId) return;

    socket.on('room-update', (data) => {
      if (data.room) dispatch(updateRoom(data.room));
      if (data.type === 'room-closed') { toast.info('Room was closed'); handleLeaveRoom(); }
    });
    socket.on('game-start', (data) => {
      if (data.room) dispatch(updateRoom(data.room));
      toast.success('Game started!');
    });
    socket.on('player-submitted', (data) => {
      const who = data.userId === currentUser?._id ? 'You' : 'Opponent';
      const msg = data.accepted
        ? `${who} solved it! (${data.testCasesPassed}/${data.testCasesTotal})`
        : `${who} submitted (${data.testCasesPassed}/${data.testCasesTotal})`;
      toast.info(msg);
    });
    socket.on('game-end', (data) => {
      dispatch(setWinner(data.winner));
      toast.success(data.winner?._id === currentUser?._id ? 'You won!' : `${data.winner?.username || 'Opponent'} won!`);
    });
    socket.on('chat-message', (data) => {
      if (data.userId !== currentUser?._id) dispatch(addChatMessage(data));
    });

    return () => {
      socket.off('room-update'); socket.off('game-start');
      socket.off('player-submitted'); socket.off('game-end'); socket.off('chat-message');
    };
  }, [socket, roomId, dispatch, currentUser]);

  const handleCreateRoom = async () => {
    if (!selectedProblemId) return toast.error('Select a problem');
    setCreateLoading(true);
    try {
      connect(); // Connect socket only when entering a room
      const res = await axiosClient.post('/api/rooms/create', { problemId: selectedProblemId, maxParticipants, timeLimit });
      dispatch(setRoomInfo(res.data));
      dispatch(updateCode(res.data.problem?.startCode?.find(s => s.language === 'javascript')?.initialCode || '// Write your code here\n'));
      // Use socketEmit (ref-based) to avoid stale closure
      setTimeout(() => socketEmit('join-room', res.data.roomId), 100);
      setView('room');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to create room'); }
    finally { setCreateLoading(false); }
  };

  const handleJoinRoom = async (rid) => {
    const roomCode = rid || joinCode.trim();
    if (!roomCode) return;
    setJoinLoading(true);
    try {
      connect(); // Connect socket only when entering a room
      const res = await axiosClient.post(`/api/rooms/${roomCode}/join`);
      dispatch(setRoomInfo(res.data));
      dispatch(updateCode(res.data.problem?.startCode?.find(s => s.language === 'javascript')?.initialCode || '// Write your code here\n'));
      setTimeout(() => socketEmit('join-room', res.data.roomId), 100);
      setView('room');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to join room'); }
    finally { setJoinLoading(false); }
  };

  const handleLeaveRoom = async () => {
    if (roomId) {
      try { await axiosClient.post(`/api/rooms/${roomId}/leave`); socketEmit('leave-room', roomId); } catch { }
    }
    disconnect(); // Disconnect when leaving the room
    dispatch(resetGame());
    setView('lobby');
  };

  const handleStartGame = async () => {
    try {
      const res = await axiosClient.post(`/api/rooms/${roomId}/start`);
      dispatch(updateRoom(res.data));
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to start game'); }
  };

  const handleSubmitCode = async () => {
    setSubmitting(true);
    try {
      const res = await axiosClient.post(`/api/rooms/${roomId}/submit`, { code, language });
      dispatch(setSubmissionResult(res.data));
      socket?.emit('player-submitted', { roomId, userId: currentUser?._id, testCasesPassed: res.data.testCasesPassed, testCasesTotal: res.data.testCasesTotal, accepted: res.data.accepted });
      res.data.accepted ? toast.success('All test cases passed!') : toast.error(`${res.data.testCasesPassed}/${res.data.testCasesTotal} test cases passed`);
    } catch (err) { toast.error(err.response?.data?.error || 'Submission failed'); }
    finally { setSubmitting(false); }
  };

  const handleCodeChange = (newCode) => {
    dispatch(updateCode(newCode));
    socket?.emit('code-update', { roomId, userId: currentUser?._id, code: newCode });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !socket) return;
    const msg = { roomId, userId: currentUser?._id, username: currentUser?.username || 'Guest', message: messageInput };
    socket.emit('chat-message', msg);
    dispatch(addChatMessage({ ...msg, timestamp: new Date() }));
    setMessageInput('');
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isHost = room?.host?._id === currentUser?._id || room?.host === currentUser?._id;
  const hostId = room?.host?._id || room?.host;
  const problem = room?.problem;

  // ═══════════════════ LOBBY VIEW ═══════════════════
  if (view === 'lobby') {
    return (
      <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
        <Navbar />
        <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
          <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#6366f1' }} />
          <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#3b82f6' }} />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-16">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-4"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <Swords className="h-3.5 w-3.5 text-[#6366f1]" />
              Multiplayer Arena
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-3">
              <span className="text-[#f0f0f5]">Code </span>
              <span className="gradient-text">Battle</span>
            </h1>
            <p className="text-[#8888a0] text-base max-w-md mx-auto">
              Challenge your friends to real-time coding duels. First to solve wins.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Join Room */}
            <GlassCard>
              <SectionHeader icon={LogIn} title="Join a Room" subtitle="Enter a room code or pick an open room" color="#3b82f6" />
              <div className="p-5 space-y-4">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ENTER ROOM CODE"
                  className="w-full px-4 py-3.5 rounded-xl text-center font-jetbrains text-lg tracking-widest text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all focus:ring-2 focus:ring-[#6366f1]/50"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
                <button
                  onClick={() => handleJoinRoom()}
                  disabled={joinLoading || !joinCode.trim()}
                  className="btn-shimmer w-full py-3 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02] shadow-lg shadow-blue-500/20 disabled:opacity-40 disabled:hover:scale-100 flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                >
                  {joinLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight size={16} />}
                  Join Battle
                </button>

                {availableRooms.length > 0 && (
                  <div className="pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <span className="text-xs font-semibold text-[#555566] uppercase tracking-wider">Open Rooms</span>
                    <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                      {availableRooms.map(r => (
                        <button key={r._id} onClick={() => handleJoinRoom(r.roomId)}
                          className="w-full flex items-center justify-between p-3 rounded-xl text-left transition-all hover:bg-white/[0.04]"
                          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <div>
                            <span className="font-jetbrains font-bold text-sm text-[#f0f0f5]">{r.roomId}</span>
                            <span className="text-xs text-[#555566] ml-2">{r.problem?.title}</span>
                          </div>
                          <span className="text-xs text-[#8888a0]">
                            <Users size={12} className="inline mr-1" />{r.participants?.length}/{r.maxParticipants}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </GlassCard>

            {/* Create Room */}
            <GlassCard>
              <SectionHeader icon={Plus} title="Create a Room" subtitle="Set up a new coding battle" color="#22c55e" />
              <div className="p-5 space-y-4">
                {/* Problem selector */}
                <div>
                  <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Problem</label>
                  <div className="relative">
                    <select value={selectedProblemId} onChange={(e) => setSelectedProblemId(e.target.value)}
                      className="w-full appearance-none px-3 py-2.5 pr-8 rounded-xl text-sm text-[#f0f0f5] outline-none cursor-pointer"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <option value="" style={{ background: '#0a0a0f' }}>Select a problem...</option>
                      {problems.map(p => (
                        <option key={p._id} value={p._id} style={{ background: '#0a0a0f' }}>
                          {p.title} ({p.difficulty})
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555566] pointer-events-none" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Max Players</label>
                    <div className="relative">
                      <select value={maxParticipants} onChange={(e) => setMaxParticipants(parseInt(e.target.value))}
                        className="w-full appearance-none px-3 py-2.5 pr-8 rounded-xl text-sm text-[#f0f0f5] outline-none cursor-pointer"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        {[2, 3, 4, 5, 6, 8, 10].map(n => <option key={n} value={n} style={{ background: '#0a0a0f' }}>{n}</option>)}
                      </select>
                      <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555566] pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Time Limit</label>
                    <div className="relative">
                      <select value={timeLimit} onChange={(e) => setTimeLimit(parseInt(e.target.value))}
                        className="w-full appearance-none px-3 py-2.5 pr-8 rounded-xl text-sm text-[#f0f0f5] outline-none cursor-pointer"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        {[15, 30, 45, 60, 90].map(n => <option key={n} value={n} style={{ background: '#0a0a0f' }}>{n} min</option>)}
                      </select>
                      <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555566] pointer-events-none" />
                    </div>
                  </div>
                </div>

                <button onClick={handleCreateRoom} disabled={createLoading || !selectedProblemId}
                  className="btn-shimmer w-full py-3 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02] shadow-lg shadow-green-500/20 disabled:opacity-40 disabled:hover:scale-100 flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #22c55e, #06b6d4)' }}>
                  {createLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus size={16} />}
                  Create Room
                </button>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════ WINNER VIEW ═══════════════════
  if (status === 'Finished' && winner) {
    const isWinner = winner._id === currentUser?._id || winner === currentUser?._id;
    return (
      <div className="min-h-screen font-inter flex items-center justify-center p-4" style={{ background: '#0a0a0f' }}>
        <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
          <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.05] blur-[120px] top-1/4 left-1/4" style={{ background: isWinner ? '#22c55e' : '#6366f1' }} />
        </div>

        <GlassCard className="relative z-10 max-w-md w-full">
          <div className="p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-5 rounded-2xl flex items-center justify-center"
              style={{ background: isWinner ? 'rgba(34,197,94,0.15)' : 'rgba(99,102,241,0.15)' }}>
              <Trophy size={40} style={{ color: isWinner ? '#22c55e' : '#8888a0' }} />
            </div>
            <h1 className="text-3xl font-extrabold text-[#f0f0f5] mb-2">
              {isWinner ? 'You Won!' : 'Game Over'}
            </h1>
            <p className="text-sm text-[#8888a0] mb-6">
              {isWinner ? 'Congratulations! You solved it first.' : `${winner.username || 'Opponent'} solved it first.`}
            </p>

            {submissionResult && (
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-[10px] text-[#555566] uppercase tracking-wider mb-1">Tests</p>
                  <p className="text-lg font-bold text-[#f0f0f5]">{submissionResult.testCasesPassed}/{submissionResult.testCasesTotal}</p>
                </div>
                <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-[10px] text-[#555566] uppercase tracking-wider mb-1">Runtime</p>
                  <p className="text-lg font-bold text-[#22c55e]">{submissionResult.runtime?.toFixed(3)}s</p>
                </div>
                <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-[10px] text-[#555566] uppercase tracking-wider mb-1">Memory</p>
                  <p className="text-lg font-bold text-[#8888a0]">{submissionResult.memory}KB</p>
                </div>
              </div>
            )}

            <button onClick={handleLeaveRoom}
              className="btn-shimmer w-full py-3 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
              Back to Lobby
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  // ═══════════════════ GAME VIEW ═══════════════════
  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }} />

      <div className="flex flex-col lg:flex-row" style={{ minHeight: '100vh' }}>

        {/* ════ LEFT SIDEBAR ════ */}
        <div className="w-full lg:w-[340px] flex flex-col" style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>

          {/* Room header */}
          <div className="p-4 flex items-center justify-between"
            style={{ background: 'rgba(10,10,15,0.9)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div>
              <div className="text-[10px] text-[#555566] font-semibold uppercase tracking-widest mb-0.5">Room Code</div>
              <div className="font-jetbrains text-xl font-bold text-[#f0f0f5] flex items-center gap-2">
                {roomId}
                <button onClick={copyRoomId} className="p-1 rounded-lg hover:bg-white/[0.06] transition-colors text-[#555566] hover:text-[#f0f0f5]">
                  {copied ? <Check size={14} className="text-[#22c55e]" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8' }}>
                <Users size={14} /> {participants.length}/{room?.maxParticipants || 4}
              </div>
              <button onClick={handleLeaveRoom} title="Leave Room"
                className="p-2 rounded-lg text-[#555566] hover:text-red-400 hover:bg-red-400/10 transition-colors">
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Players */}
          <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="text-[10px] text-[#555566] font-semibold uppercase tracking-widest mb-3">Players</div>
            <div className="space-y-2">
              {participants.map((p, i) => (
                <PlayerRow key={i} participant={p} hostId={hostId} isCurrent={p.user?._id === currentUser?._id} />
              ))}
            </div>

            {status === 'Waiting' && isHost && (
              <button onClick={handleStartGame} disabled={participants.length < 2}
                className="btn-shimmer w-full mt-4 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-green-500/20 disabled:opacity-40 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #22c55e, #06b6d4)' }}>
                <Play size={16} /> Start Game
              </button>
            )}
            {status === 'Waiting' && !isHost && (
              <p className="text-xs text-[#555566] mt-3 text-center">Waiting for host to start...</p>
            )}
          </div>

          {/* Problem description */}
          {problem && (
            <div className="flex-1 p-4 overflow-y-auto" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-2 mb-3">
                <h2 className="text-base font-bold text-[#f0f0f5]">{problem.title}</h2>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase"
                  style={{
                    background: problem.difficulty === 'easy' ? 'rgba(34,197,94,0.1)' : problem.difficulty === 'medium' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                    color: problem.difficulty === 'easy' ? '#22c55e' : problem.difficulty === 'medium' ? '#f59e0b' : '#ef4444',
                    border: `1px solid ${problem.difficulty === 'easy' ? 'rgba(34,197,94,0.2)' : problem.difficulty === 'medium' ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)'}`
                  }}>
                  {problem.difficulty}
                </span>
              </div>
              <div className="text-sm text-[#8888a0] leading-relaxed whitespace-pre-wrap">{problem.description}</div>
            </div>
          )}

          {/* Chat */}
          <div className="flex flex-col" style={{ height: '220px' }}>
            <div className="flex-1 p-3 overflow-y-auto space-y-2">
              {chatMessages.length === 0 && (
                <p className="text-xs text-[#555566] text-center pt-8">No messages yet</p>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex flex-col max-w-[85%] ${msg.userId === currentUser?._id ? 'self-end items-end' : 'self-start items-start'}`}>
                  <span className="text-[10px] text-[#555566] mb-0.5 px-1">{msg.username}</span>
                  <div className={`px-3 py-1.5 rounded-2xl text-sm ${msg.userId === currentUser?._id
                    ? 'rounded-tr-sm text-white'
                    : 'rounded-tl-sm text-[#c8c8d0]'
                    }`}
                    style={{
                      background: msg.userId === currentUser?._id ? 'linear-gradient(135deg, #3b82f6, #6366f1)' : 'rgba(255,255,255,0.04)',
                      border: msg.userId !== currentUser?._id ? '1px solid rgba(255,255,255,0.06)' : 'none'
                    }}>
                    {msg.message}
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} className="p-2 flex gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <input type="text" value={messageInput} onChange={(e) => setMessageInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-full text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
                placeholder="Message..."
              />
              <button type="submit"
                className="p-2.5 rounded-full text-white transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>

        {/* ════ RIGHT: CODE EDITOR ════ */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Editor toolbar */}
          <div className="px-4 py-3 flex items-center justify-between"
            style={{ background: 'rgba(10,10,15,0.9)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[#22c55e]' : 'bg-red-500'}`} />
                <span className="text-xs font-medium text-[#8888a0]">{isConnected ? 'Connected' : 'Connecting...'}</span>
              </div>
              <div className="relative">
                <select value={language} onChange={(e) => dispatch(setLanguage(e.target.value))}
                  className="appearance-none pl-3 pr-8 py-1.5 rounded-lg text-xs font-medium text-[#f0f0f5] outline-none cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <option value="javascript" style={{ background: '#0a0a0f' }}>JavaScript</option>
                  <option value="typescript" style={{ background: '#0a0a0f' }}>TypeScript</option>
                  <option value="python" style={{ background: '#0a0a0f' }}>Python</option>
                  <option value="cpp" style={{ background: '#0a0a0f' }}>C++</option>
                  <option value="c" style={{ background: '#0a0a0f' }}>C</option>
                  <option value="java" style={{ background: '#0a0a0f' }}>Java</option>
                  <option value="go" style={{ background: '#0a0a0f' }}>Go</option>
                  <option value="rust" style={{ background: '#0a0a0f' }}>Rust</option>
                </select>
                <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#555566] pointer-events-none" />
              </div>
            </div>

            <button onClick={handleSubmitCode} disabled={submitting || status !== 'Playing'}
              className="btn-shimmer flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white shadow-lg shadow-green-500/20 disabled:opacity-40 disabled:shadow-none transition-all hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg, #22c55e, #06b6d4)' }}>
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit
            </button>
          </div>

          {/* Submission result bar */}
          {submissionResult && (
            <div className="px-4 py-2.5 flex items-center gap-3 text-sm font-medium"
              style={{
                background: submissionResult.accepted ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                borderBottom: `1px solid ${submissionResult.accepted ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
                color: submissionResult.accepted ? '#22c55e' : '#ef4444'
              }}>
              {submissionResult.accepted ? <Check size={16} /> : <X size={16} />}
              {submissionResult.accepted ? 'Accepted' : 'Wrong Answer'} — {submissionResult.testCasesPassed}/{submissionResult.testCasesTotal} passed
              <span className="ml-auto text-xs text-[#8888a0]">
                Runtime: {submissionResult.runtime?.toFixed(3)}s | Memory: {submissionResult.memory}KB
              </span>
            </div>
          )}

          {/* Monaco editor */}
          <div className="flex-1" style={{ minHeight: '500px' }}>
            <MonacoEditor
              width="100%"
              height="100%"
              language={language === 'cpp' ? 'cpp' : language}
              theme="vs-dark"
              value={code}
              options={{
                selectOnLineNumbers: true,
                minimap: { enabled: false },
                fontSize: 14,
                readOnly: status !== 'Playing',
                automaticLayout: true,
                scrollBeyondLastLine: false,
                padding: { top: 12 },
                wordWrap: 'on'
              }}
              onChange={handleCodeChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultiplayerGamePage;
