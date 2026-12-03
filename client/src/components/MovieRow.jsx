import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, Plus, Check } from 'lucide-react';
import { tmdb, POSTER_BASE_URL, BACKDROP_BASE_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MovieRow({
  id,
  title,
  fetchUrl,
  items: propItems,
  isLargeRow = false,
}) {
  const [movies, setMovies] = useState(propItems || []);
  const rowRef = useRef(null);
  const { activeProfile, toggleMyList } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (propItems) {
      setMovies(propItems);
      return;
    }
    if (!fetchUrl) return;

    const fetchRowMovies = async () => {
      try {
        const { data } = await tmdb.get(fetchUrl);
        setMovies(data.results || []);
      } catch (err) {
        console.error(`Error fetching row "${title}":`, err);
      }
    };
    fetchRowMovies();
  }, [fetchUrl, propItems, title]);

  const slide = (direction) => {
    if (!rowRef.current) return;
    const distance = direction === 'left' ? -600 : 600;
    rowRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  const openPlayer = (item) => {
    const normalizedId = item.movieId || item.id;
    navigate(`/watch/${normalizedId}`, {
      state: {
        movie: {
          ...item,
          id: Number(normalizedId) || normalizedId,
        },
        mediaType: item.media_type || (item.first_air_date ? 'tv' : 'movie'),
        resumeSeconds: item.progressSeconds || 0,
      },
    });
  };

  if (!movies || movies.length === 0) return null;

  return (
    <section id={id} className="px-4 sm:px-10 my-7 group/row relative">
      <h2 className="text-lg sm:text-xl font-bold text-neutral-100 mb-3">
        {title}
      </h2>

      <div className="relative">
        <button
          type="button"
          onClick={() => slide('left')}
          aria-label="Scroll left"
          className="hidden sm:flex items-center justify-center absolute left-0 top-0 bottom-0 z-20 w-10 bg-black/60 hover:bg-black/85 opacity-0 group-hover/row:opacity-100 transition cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>

        <div
          ref={rowRef}
          className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth pb-2"
        >
          {movies.map((item) => {
            const imgPath = isLargeRow
              ? item.poster_path || item.backdrop_path
              : item.backdrop_path || item.poster_path;

            if (!imgPath) return null;

            const itemTitle = item.title || item.name || item.original_name;
            const numericId = Number(item.movieId || item.id);
            const inList = activeProfile?.myList?.some((m) => m.id === numericId);
            const progressPercent =
              item.durationSeconds > 0
                ? Math.min(100, Math.round((item.progressSeconds / item.durationSeconds) * 100))
                : 0;

            return (
              <div
                key={item.movieId || item.id}
                className={`relative shrink-0 rounded overflow-hidden bg-neutral-900 group/card transition-transform duration-300 hover:scale-105 hover:z-10 ${
                  isLargeRow
                    ? 'w-36 sm:w-44 h-56 sm:h-64'
                    : 'w-56 sm:w-64 h-32 sm:h-36'
                }`}
              >
                <img
                  src={`${isLargeRow ? POSTER_BASE_URL : BACKDROP_BASE_URL}${imgPath}`}
                  alt={itemTitle}
                  loading="lazy"
                  onClick={() => openPlayer(item)}
                  className="w-full h-full object-cover cursor-pointer"
                />

                {progressPercent > 0 && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-neutral-700">
                    <div
                      className="h-full bg-[#E50914]"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent p-2.5 opacity-0 group-hover/card:opacity-100 transition-opacity flex items-center justify-between gap-2">
                  <span
                    onClick={() => openPlayer(item)}
                    className="text-xs font-semibold text-white truncate cursor-pointer"
                  >
                    {itemTitle}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openPlayer(item)}
                      title="Play"
                      className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center hover:bg-neutral-200 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-black ml-0.5" />
                    </button>

                    {!item.movieId && (
                      <button
                        type="button"
                        onClick={() => toggleMyList(item)}
                        title={inList ? 'Remove from My List' : 'Add to My List'}
                        className="w-6 h-6 rounded-full border border-neutral-300 bg-black/60 text-white flex items-center justify-center hover:border-white cursor-pointer"
                      >
                        {inList ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => slide('right')}
          aria-label="Scroll right"
          className="hidden sm:flex items-center justify-center absolute right-0 top-0 bottom-0 z-20 w-10 bg-black/60 hover:bg-black/85 opacity-0 group-hover/row:opacity-100 transition cursor-pointer"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>
      </div>
    </section>
  );
}