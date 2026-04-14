import { useState, useRef, useEffect } from 'react';
import { Pause, Play, VideoOff } from 'lucide-react';

const Editorial = ({ secureUrl, thumbnailUrl, duration }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    const handleTimeUpdate = () => { if (video) setCurrentTime(video.currentTime); };
    if (video) {
      video.addEventListener('timeupdate', handleTimeUpdate);
      return () => video.removeEventListener('timeupdate', handleTimeUpdate);
    }
  }, []);

  if (!secureUrl) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <VideoOff className="w-12 h-12 text-[#555566] mb-3" />
        <p className="text-[#8888a0] font-medium">No editorial video available yet.</p>
        <p className="text-xs text-[#555566] mt-1">Check back later for a video explanation.</p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full max-w-2xl mx-auto rounded-xl overflow-hidden"
      style={{ border: '1px solid rgba(255,255,255,0.08)' }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <video
        ref={videoRef}
        src={secureUrl}
        poster={thumbnailUrl}
        onClick={togglePlayPause}
        className="w-full aspect-video cursor-pointer"
        style={{ background: '#0a0a0f' }}
      />

      {/* Controls */}
      <div className={`absolute bottom-0 left-0 right-0 p-4 transition-opacity ${isHovering || !isPlaying ? 'opacity-100' : 'opacity-0'}`}
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
        <div className="flex items-center gap-3">
          <button onClick={togglePlayPause} className="w-9 h-9 rounded-full flex items-center justify-center text-white transition-all hover:scale-110"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
            {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
          </button>
          <span className="text-xs text-[#8888a0] font-jetbrains tabular-nums">{formatTime(currentTime)}</span>
          <input
            type="range" min="0" max={duration || 0} value={currentTime}
            onChange={(e) => { if (videoRef.current) videoRef.current.currentTime = Number(e.target.value); }}
            className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #6366f1 0%, #6366f1 ${duration ? (currentTime / duration) * 100 : 0}%, rgba(255,255,255,0.15) ${duration ? (currentTime / duration) * 100 : 0}%, rgba(255,255,255,0.15) 100%)`
            }}
          />
          <span className="text-xs text-[#8888a0] font-jetbrains tabular-nums">{formatTime(duration || 0)}</span>
        </div>
      </div>
    </div>
  );
};

export default Editorial;
