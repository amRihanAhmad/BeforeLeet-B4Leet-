import { useState, useRef, useEffect } from 'react';
import { Pause, Play, Volume2, VolumeX, Maximize, RotateCcw, Video, Lightbulb, BookOpen, Clock, Gauge } from 'lucide-react';

const Editorial = ({ secureUrl, thumbnailUrl, duration }) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];

  // Format seconds to MM:SS
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setIsMuted(newVolume === 0);
    }
  };

  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  const restartVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleProgressClick = (e) => {
    if (videoRef.current && duration) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const newTime = (clickX / rect.width) * duration;
      videoRef.current.currentTime = newTime;
    }
  };

  // Update current time during playback
  useEffect(() => {
    const video = videoRef.current;

    const handleTimeUpdate = () => {
      if (video) setCurrentTime(video.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    if (video) {
      video.addEventListener('timeupdate', handleTimeUpdate);
      video.addEventListener('ended', handleEnded);
      return () => {
        video.removeEventListener('timeupdate', handleTimeUpdate);
        video.removeEventListener('ended', handleEnded);
      };
    }
  }, []);

  // If no video URL, show enhanced placeholder
  if (!secureUrl) {
    return (
      <div className="py-8">
        {/* No Video Header */}
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-purple-500/30 rounded-full blur-2xl animate-pulse"></div>
            <div className="relative p-8 bg-gradient-to-br from-base-200 to-base-300 rounded-3xl border border-base-300 shadow-xl">
              <Video className="h-16 w-16 text-primary/40" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-base-content mb-2">Video Coming Soon</h3>
          <p className="text-base-content/60 max-w-md mb-8">
            The editorial video for this problem is being prepared. In the meantime, try these approaches:
          </p>

          {/* Tips Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl w-full">
            <div className="card bg-base-100 border border-base-300 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all">
              <div className="card-body p-5">
                <div className="w-12 h-12 rounded-xl bg-success/15 flex items-center justify-center mb-3">
                  <Lightbulb className="h-6 w-6 text-success" />
                </div>
                <h4 className="font-semibold text-base-content">Understand First</h4>
                <p className="text-sm text-base-content/60">Read the problem carefully and identify the pattern</p>
              </div>
            </div>

            <div className="card bg-base-100 border border-base-300 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all">
              <div className="card-body p-5">
                <div className="w-12 h-12 rounded-xl bg-warning/15 flex items-center justify-center mb-3">
                  <BookOpen className="h-6 w-6 text-warning" />
                </div>
                <h4 className="font-semibold text-base-content">Break It Down</h4>
                <p className="text-sm text-base-content/60">Divide the problem into smaller subproblems</p>
              </div>
            </div>

            <div className="card bg-base-100 border border-base-300 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all">
              <div className="card-body p-5">
                <div className="w-12 h-12 rounded-xl bg-info/15 flex items-center justify-center mb-3">
                  <Clock className="h-6 w-6 text-info" />
                </div>
                <h4 className="font-semibold text-base-content">Start Simple</h4>
                <p className="text-sm text-base-content/60">Get a brute force solution working first</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="py-4">
      {/* Video Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/15 rounded-xl">
            <Video className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-base-content">Solution Walkthrough</h3>
            <p className="text-sm text-base-content/60">Watch the step-by-step explanation</p>
          </div>
        </div>
        {duration && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-base-200 rounded-lg">
            <Clock className="h-4 w-4 text-base-content/60" />
            <span className="text-sm font-medium text-base-content/70">{formatTime(duration)}</span>
          </div>
        )}
      </div>

      {/* Video Player */}
      <div
        ref={containerRef}
        className="relative w-full rounded-2xl overflow-hidden shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] border border-base-300 bg-black group"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => {
          setIsHovering(false);
          setShowVolumeSlider(false);
          setShowSpeedMenu(false);
        }}
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          src={secureUrl}
          poster={thumbnailUrl}
          onClick={togglePlayPause}
          className="w-full aspect-video bg-black cursor-pointer"
        />

        {/* Play button overlay (center) - only when paused */}
        {!isPlaying && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/60 via-black/20 to-transparent cursor-pointer"
            onClick={togglePlayPause}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-primary/50 rounded-full blur-xl animate-pulse"></div>
              <div className="relative p-6 rounded-full bg-gradient-to-br from-primary to-purple-600 shadow-[0_8px_30px_-4px_rgba(99,102,241,0.6)] hover:scale-110 transition-transform duration-200">
                <Play className="h-12 w-12 text-white fill-white" />
              </div>
            </div>
          </div>
        )}

        {/* Video Controls Overlay */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4 pt-16 transition-all duration-300 ${
            isHovering || !isPlaying ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          {/* Progress Bar */}
          <div className="mb-4 group/progress">
            <div
              className="relative h-1.5 bg-white/20 rounded-full overflow-visible cursor-pointer hover:h-2.5 transition-all"
              onClick={handleProgressClick}
            >
              {/* Buffered/Background */}
              <div className="absolute inset-0 bg-white/10 rounded-full"></div>

              {/* Progress */}
              <div
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-primary via-purple-500 to-primary rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />

              {/* Thumb */}
              <div
                className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg opacity-0 group-hover/progress:opacity-100 transition-opacity"
                style={{ left: `calc(${progressPercent}% - 8px)` }}
              />
            </div>

            {/* Time markers */}
            <div className="flex justify-between mt-1.5 text-xs text-white/60 font-mono">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {/* Play/Pause Button */}
              <button
                onClick={togglePlayPause}
                className="p-2.5 rounded-xl hover:bg-white/15 transition-colors"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5 text-white" />
                ) : (
                  <Play className="h-5 w-5 text-white fill-white" />
                )}
              </button>

              {/* Restart Button */}
              <button
                onClick={restartVideo}
                className="p-2.5 rounded-xl hover:bg-white/15 transition-colors"
                aria-label="Restart"
              >
                <RotateCcw className="h-4 w-4 text-white" />
              </button>

              {/* Volume Control */}
              <div
                className="relative flex items-center"
                onMouseEnter={() => setShowVolumeSlider(true)}
                onMouseLeave={() => setShowVolumeSlider(false)}
              >
                <button
                  onClick={toggleMute}
                  className="p-2.5 rounded-xl hover:bg-white/15 transition-colors"
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-5 w-5 text-white" />
                  ) : (
                    <Volume2 className="h-5 w-5 text-white" />
                  )}
                </button>

                {/* Volume Slider */}
                <div className={`overflow-hidden transition-all duration-200 ${showVolumeSlider ? 'w-24 opacity-100 ml-1' : 'w-0 opacity-0'}`}>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-full h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg"
                  />
                </div>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1">
              {/* Playback Speed */}
              <div className="relative">
                <button
                  onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-white/15 transition-colors"
                >
                  <Gauge className="h-4 w-4 text-white" />
                  <span className="text-sm text-white font-medium">{playbackSpeed}x</span>
                </button>

                {/* Speed Menu */}
                {showSpeedMenu && (
                  <div className="absolute bottom-full right-0 mb-2 py-2 bg-base-100 rounded-xl shadow-2xl border border-base-300 min-w-[100px] z-50">
                    {speedOptions.map((speed) => (
                      <button
                        key={speed}
                        onClick={() => handleSpeedChange(speed)}
                        className={`w-full px-4 py-2 text-sm text-left hover:bg-base-200 transition-colors ${
                          playbackSpeed === speed ? 'text-primary font-semibold bg-primary/10' : 'text-base-content'
                        }`}
                      >
                        {speed}x {speed === 1 && '(Normal)'}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Fullscreen Button */}
              <button
                onClick={toggleFullscreen}
                className="p-2.5 rounded-xl hover:bg-white/15 transition-colors"
                aria-label="Fullscreen"
              >
                <Maximize className="h-5 w-5 text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pro Tip Section */}
      <div className="mt-4 p-4 bg-gradient-to-r from-primary/5 to-purple-500/5 rounded-xl border border-primary/20">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-primary/15 rounded-lg flex-shrink-0">
            <Lightbulb className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h4 className="font-medium text-sm text-base-content mb-1">Pro Tip</h4>
            <p className="text-xs text-base-content/60">
              Pause the video and try implementing each step yourself before watching the solution.
              Use the speed controls to slow down complex explanations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editorial;
