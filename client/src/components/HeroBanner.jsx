import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Plus, Check } from 'lucide-react';
import { tmdb, requests, IMAGE_BASE_URL, POSTER_BASE_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function HeroBanner() {
  const [movie, setMovie] = useState(null);
  const [imgError, setImgError] = useState(false);
  const { activeProfile, toggleMyList } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHero = async () => {
      try {
        const { data } = await tmdb.get(requests.fetchNetflixOriginals);
        const candidates = (data.results || []).filter(
          (item) => item.backdrop_path || item.poster_path
        );
        if (candidates.length > 0) {
          const randomItem = candidates[Math.floor(Math.random() * candidates.length)];
          setImgError(false);
          setMovie(randomItem);
        }
      } catch (err) {
        console.error('Failed to load hero banner:', err);
      }
    };
    fetchHero();
  }, []);

  if (!movie) {
    return <div className="h-[65vh] w-full bg-neutral-900 animate-pulse" />;
  }

  const title = movie.title || movie.name || movie.original_name;
  const isInMyList = activeProfile?.myList?.some((item) => item.id === movie.id);
  const bgUrl = movie.backdrop_path
    ? `${IMAGE_BASE_URL}${movie.backdrop_path}`
    : `${POSTER_BASE_URL}${movie.poster_path}`;

  const handlePlay = () => {
    navigate(`/watch/${movie.id}`, {
      state: {
        movie,
        mediaType: movie.first_air_date ? 'tv' : 'movie',
      },
    });
  };

  return (
    <header className="relative h-[70vh] sm:h-[80vh] w-full flex items-end pb-16 sm:pb-24 px-4 sm:px-10 bg-gradient-to-br from-[#2b0606] via-[#181818] to-[#141414]">
      {!imgError && bgUrl && (
        <img
          src={bgUrl}
          alt={title}
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent z-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/30 z-0" />

      <div className="relative z-10 max-w-xl space-y-4">
        <span className="inline-block text-xs font-bold tracking-widest uppercase text-[#E50914] bg-black/70 px-2.5 py-1 rounded">
          Featured Original
        </span>
        <h1 className="text-3xl sm:text-5xl font-black leading-tight drop-shadow-md">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-neutral-200 line-clamp-3 drop-shadow">
          {movie.overview}
        </p>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handlePlay}
            className="flex items-center gap-2 bg-white hover:bg-neutral-200 text-black font-bold px-6 py-2.5 rounded transition cursor-pointer"
          >
            <Play className="w-5 h-5 fill-black" />
            Play
          </button>

          <button
            type="button"
            onClick={() => toggleMyList(movie)}
            className="flex items-center gap-2 bg-neutral-700/80 hover:bg-neutral-600/80 text-white font-semibold px-5 py-2.5 rounded transition cursor-pointer"
          >
            {isInMyList ? (
              <>
                <Check className="w-5 h-5" />
                In My List
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                My List
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}