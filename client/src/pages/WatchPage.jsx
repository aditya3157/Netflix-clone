import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  RotateCw,
  Maximize,
  Minimize,
  Film,
  Tv,
} from 'lucide-react';
import { tmdb } from '../services/api';
import { useAuth } from '../context/AuthContext';

// Reliable public sample MP4 streams for full HTML5 audio + video playback testing
const SAMPLE_STREAMS = [
  {
    label: 'Big Buck Bunny (1080p MP4)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  },
  {
    label: 'Sintel Short Film (MP4)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
  },
  {
    label: 'Tears of Steel (MP4)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
  },
];

const formatTime = (secs = 0) => {
  if (!Number.isFinite(secs) || secs < 0) return '0:00';
  const mins = Math.floor(secs / 60);
  const rem = Math.floor(secs % 60);
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
};

export default function WatchPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { saveProgress } = useAuth();

  const state = location.state || {};
  const initialMovie = state.movie || null;
  const mediaType = state.mediaType || 'movie';
  const resumeSeconds = state.resumeSeconds || 0;

  const [details, setDetails] = useState(initialMovie);
  const [trailerKey, setTrailerKey] = useState('');
  const [mode, setMode] = useState('mp4'); // 'mp4' | 'trailer'
  const [selectedStream, setSelectedStream] = useState(SAMPLE_STREAMS[0].url);
  const [customUrlInput, setCustomUrlInput] = useState('');

  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const lastSavedRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Fetch movie/TV metadata & YouTube trailer key from TMDB
  useEffect(() => {
    const loadMediaInfo = async () => {
      try {
        const endpoint = mediaType === 'tv' ? `/tv/${id}` : `/movie/${id}`;
        const videoEndpoint =
          mediaType === 'tv' ? `/tv/${id}/videos` : `/movie/${id}/videos`;

        const [infoRes, videosRes] = await Promise.allSettled([
          tmdb.get(endpoint),
          tmdb.get(videoEndpoint),
        ]);

        if (infoRes.status === 'fulfilled') {
          setDetails((prev) => ({ ...prev, ...infoRes.value.data }));
        }

        if (videosRes.status === 'fulfilled') {
          const results = videosRes.value.data?.results || [];
          const trailer =
            results.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
            results.find((v) => v.site === 'YouTube');
          if (trailer?.key) {
            setTrailerKey(trailer.key);
          }
        }
      } catch (err) {
        console.error('Error loading title details:', err);
      }
    };

    if (id) loadMediaInfo();
  }, [id, mediaType]);

  // Apply saved resume position & volume on MP4 metadata load
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration || 0);
    video.volume = volume;
    video.muted = isMuted;

    if (resumeSeconds > 0 && resumeSeconds < (video.duration || Infinity) - 5) {
      video.currentTime = resumeSeconds;
      setCurrentTime(resumeSeconds);
    }

    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const persistWatchProgress = async (force = false) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    const nowSec = Math.floor(video.currentTime);
    if (!force && Math.abs(nowSec - lastSavedRef.current) < 10) return;
    lastSavedRef.current = nowSec;

    const title =
      details?.title || details?.name || details?.original_name || 'Untitled';

    try {
      await saveProgress({
        movieId: String(id),
        title,
        backdrop_path: details?.backdrop_path || '',
        poster_path: details?.poster_path || '',
        media_type: mediaType,
        progressSeconds: nowSec,
        durationSeconds: Math.floor(video.duration),
      });
    } catch (err) {
      console.error('Could not save watch progress:', err);
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    persistWatchProgress(false);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
      persistWatchProgress(true);
    }
  };

  const skipBy = (delta) => {
    const video = videoRef.current;
    if (!video) return;
    const nextTime = Math.min(
      Math.max(0, video.currentTime + delta),
      video.duration || 0
    );
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleSeek = (e) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max(0, (e.clientX - rect.left) / rect.width), 1);
    const targetTime = ratio * video.duration;
    video.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const handleVolumeChange = (e) => {
    const nextVol = parseFloat(e.target.value);
    setVolume(nextVol);
    if (videoRef.current) {
      videoRef.current.volume = nextVol;
      videoRef.current.muted = nextVol === 0;
    }
    setIsMuted(nextVol === 0);
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  // Keyboard shortcuts for MP4 mode: Space (play/pause), Left/Right (skip 10s), M (mute), F (fullscreen)
  useEffect(() => {
    if (mode !== 'mp4') return;
    const onKeyDown = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        skipBy(10);
      } else if (e.code === 'ArrowLeft') {
        skipBy(-10);
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleApplyCustomUrl = (e) => {
    e.preventDefault();
    if (!customUrlInput.trim()) return;
    setSelectedStream(customUrlInput.trim());
    setMode('mp4');
  };

  const title =
    details?.title || details?.name || details?.original_name || 'Now Playing';
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-8 py-3 bg-neutral-950 border-b border-neutral-800">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={async () => {
              await persistWatchProgress(true);
              navigate('/browse');
            }}
            className="flex items-center gap-2 text-neutral-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back to Browse</span>
          </button>
          <span className="text-neutral-600">|</span>
          <h1 className="text-base sm:text-lg font-bold truncate max-w-xs sm:max-w-md">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('mp4')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
              mode === 'mp4'
                ? 'bg-[#E50914] text-white'
                : 'bg-neutral-800 text-neutral-300 hover:text-white'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            HD Stream Player
          </button>

          <button
            type="button"
            onClick={() => setMode('trailer')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
              mode === 'trailer'
                ? 'bg-[#E50914] text-white'
                : 'bg-neutral-800 text-neutral-300 hover:text-white'
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            TMDB Trailer
          </button>
        </div>
      </div>

      {/* Player Viewport */}
      <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-6">
        {mode === 'mp4' ? (
          <div
            ref={containerRef}
            className="relative w-full max-w-5xl aspect-video bg-black rounded-md overflow-hidden border border-neutral-800 shadow-2xl group"
          >
            <video
              ref={videoRef}
              src={selectedStream}
              onClick={togglePlay}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onPause={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              className="w-full h-full object-contain bg-black cursor-pointer"
            />

            {/* Bottom Netflix-Style Control Bar */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-4 pt-8 pb-3 space-y-2.5">
              {/* Scrubbable Progress Bar */}
              <div
                onClick={handleSeek}
                className="w-full h-1.5 hover:h-2.5 bg-neutral-700 rounded-full cursor-pointer transition-all overflow-hidden"
              >
                <div
                  className="h-full bg-[#E50914]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="hover:text-neutral-300 cursor-pointer"
                    title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-white" />
                    ) : (
                      <Play className="w-5 h-5 fill-white" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => skipBy(-10)}
                    className="hover:text-neutral-300 cursor-pointer"
                    title="Rewind 10s (Left Arrow)"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => skipBy(10)}
                    className="hover:text-neutral-300 cursor-pointer"
                    title="Forward 10s (Right Arrow)"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="hover:text-neutral-300 cursor-pointer"
                      title="Mute (M)"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="w-5 h-5 text-[#E50914]" />
                      ) : (
                        <Volume2 className="w-5 h-5" />
                      )}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-16 sm:w-24 accent-[#E50914] cursor-pointer"
                    />
                  </div>

                  <span className="text-xs text-neutral-300 tabular-nums">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="hover:text-neutral-300 cursor-pointer"
                  title="Fullscreen (F)"
                >
                  {isFullscreen ? (
                    <Minimize className="w-5 h-5" />
                  ) : (
                    <Maximize className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : trailerKey ? (
          <div className="w-full max-w-5xl aspect-video rounded-md overflow-hidden border border-neutral-800">
            <iframe
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
              title={`${title} Trailer`}
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        ) : (
          <div className="w-full max-w-3xl aspect-video bg-neutral-900 border border-neutral-800 rounded-md flex flex-col items-center justify-center p-6 text-center space-y-3">
            <p className="text-neutral-300 font-medium">
              No TMDB trailer found for this title.
            </p>
            <button
              type="button"
              onClick={() => setMode('mp4')}
              className="bg-[#E50914] text-white text-sm font-semibold px-4 py-2 rounded cursor-pointer"
            >
              Switch to HD Stream Player
            </button>
          </div>
        )}

        {/* Stream Selector & Custom MP4 URL Bar */}
        <div className="w-full max-w-5xl mt-4 bg-neutral-900/90 border border-neutral-800 rounded-md p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Select Video & Audio Stream:
            </span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_STREAMS.map((s) => (
                <button
                  key={s.url}
                  type="button"
                  onClick={() => {
                    setSelectedStream(s.url);
                    setMode('mp4');
                  }}
                  className={`text-xs px-3 py-1.5 rounded border cursor-pointer ${
                    selectedStream === s.url && mode === 'mp4'
                      ? 'border-white bg-white text-black font-semibold'
                      : 'border-neutral-700 bg-neutral-800 text-neutral-300 hover:border-neutral-500'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleApplyCustomUrl} className="flex gap-2">
            <input
              type="url"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              placeholder="Or paste any direct .mp4 video link here..."
              className="flex-1 bg-neutral-800 text-sm text-white placeholder-neutral-500 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-white"
            />
            <button
              type="submit"
              className="bg-neutral-700 hover:bg-neutral-600 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer"
            >
              Load Stream
            </button>
          </form>

          {details?.overview && (
            <p className="text-xs sm:text-sm text-neutral-400 pt-1">
              {details.overview}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}