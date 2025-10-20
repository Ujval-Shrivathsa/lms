import React, { useState, useRef, useEffect } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff, Share2, Users, Copy, Check } from 'lucide-react';

export default function App() {
  const [mode, setMode] = useState('home');
  const [roomId, setRoomId] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [copied, setCopied] = useState(false);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const streamRef = useRef(null);
  const peerConnectionRef = useRef(null);

  // Initialize media stream
  const startStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true
      });
      streamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setIsStreaming(true);
    } catch (error) {
      console.error('Error accessing media devices:', error);
      alert('Please allow access to camera and microphone');
    }
  };

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsStreaming(false);
    setIsVideoOn(true);
    setIsMicOn(true);
  };

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTracks = streamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMicOn(!isMicOn);
    }
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTracks = streamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoOn(!isVideoOn);
    }
  };

  const generateRoomId = () => {
    const newRoomId = Math.random().toString(36).substring(2, 11);
    setRoomId(newRoomId);
    return newRoomId;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartStream = () => {
    const id = generateRoomId();
    setMode('streaming');
    startStream();
  };

  const handleJoinCall = async () => {
    if (roomId.trim()) {
      setMode('calling');
      await startStream();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Home Screen */}
      {mode === 'home' && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <div className="text-center mb-12">
              <div className="inline-block p-4 bg-blue-600 rounded-full mb-4">
                <Video className="w-12 h-12 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-white mb-2">VidCall Pro</h1>
              <p className="text-slate-400">Crystal clear video calls & livestreaming</p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleStartStream}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-4 px-6 rounded-lg transition-all transform hover:scale-105 flex items-center justify-center gap-3"
              >
                <Share2 className="w-5 h-5" />
                Start Livestream
              </button>

              <button
                onClick={() => setMode('join')}
                className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-4 px-6 rounded-lg transition-all transform hover:scale-105 flex items-center justify-center gap-3"
              >
                <Phone className="w-5 h-5" />
                Join Call
              </button>
            </div>

            <div className="mt-8 p-4 bg-slate-800 rounded-lg border border-slate-700">
              <p className="text-slate-400 text-sm">✓ Free HD video calls<br/>✓ No account needed<br/>✓ Works on any device<br/>✓ Secure & private</p>
            </div>
          </div>
        </div>
      )}

      {/* Join Call Screen */}
      {mode === 'join' && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <button
              onClick={() => setMode('home')}
              className="text-slate-400 hover:text-white mb-6 flex items-center gap-2"
            >
              ← Back
            </button>

            <div className="bg-slate-800 rounded-xl p-8 border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-6">Enter Room ID</h2>
              
              <input
                type="text"
                placeholder="Paste room ID here"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 mb-4 focus:outline-none focus:border-blue-500"
              />

              <button
                onClick={handleJoinCall}
                disabled={!roomId.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-3"
              >
                <Phone className="w-5 h-5" />
                Join Call
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Streaming/Calling Screen */}
      {(mode === 'streaming' || mode === 'calling') && (
        <div className="min-h-screen flex flex-col">
          {/* Main Video Area */}
          <div className="flex-1 flex items-center justify-center p-4 bg-black/50">
            <div className="w-full max-w-4xl">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-auto rounded-xl bg-black shadow-2xl"
              />
            </div>
          </div>

          {/* Room ID Display & Control Bar */}
          <div className="bg-slate-800 border-t border-slate-700 p-6">
            {mode === 'streaming' && (
              <div className="max-w-4xl mx-auto mb-6">
                <div className="flex items-center justify-between bg-slate-700 rounded-lg p-4">
                  <div>
                    <p className="text-slate-400 text-sm mb-1">Share this ID to viewers</p>
                    <p className="text-white font-mono text-lg font-bold">{roomId}</p>
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
            )}

            {/* Control Buttons */}
            <div className="max-w-4xl mx-auto flex items-center justify-center gap-4">
              <button
                onClick={toggleMic}
                className={`p-3 rounded-full transition-all ${
                  isMicOn
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                {isMicOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
              </button>

              <button
                onClick={toggleVideo}
                className={`p-3 rounded-full transition-all ${
                  isVideoOn
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                {isVideoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
              </button>

              <button
                onClick={() => {
                  stopStream();
                  setMode('home');
                  setRoomId('');
                }}
                className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-all"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </div>

            {/* Status Bar */}
            <div className="max-w-4xl mx-auto mt-4 text-center text-slate-400 text-sm">
              {mode === 'streaming' && (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  Live Streaming
                </div>
              )}
              {mode === 'calling' && (
                <div className="flex items-center justify-center gap-2">
                  <Users className="w-4 h-4" />
                  Call Connected
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}