import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import { requests, tmdb } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BrowsePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const { activeProfile } = useAuth();

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const { data } = await tmdb.get('/search/multi', {
          params: { query: trimmed },
        });
        const filtered = (data.results || []).filter(
          (item) =>
            (item.media_type === 'movie' || item.media_type === 'tv') &&
            (item.backdrop_path || item.poster_path)
        );
        setSearchResults(filtered);
      } catch (err) {
        console.error('Search failed:', err);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-[#141414] text-white pb-16">
      <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      {searchQuery.trim() ? (
        <div className="pt-24">
          <MovieRow
            title={`Search results for "${searchQuery.trim()}"`}
            items={searchResults}
          />
          {searchResults.length === 0 && (
            <p className="px-4 sm:px-10 text-neutral-400 text-sm">
              No matching titles found. Try another movie or show name.
            </p>
          )}
        </div>
      ) : (
        <>
          <HeroBanner />

          <div className="-mt-10 sm:-mt-16 relative z-10 space-y-2">
            {activeProfile?.continueWatching?.length > 0 && (
              <MovieRow
                id="row-continue"
                title={`Continue Watching for ${activeProfile.name}`}
                items={activeProfile.continueWatching}
              />
            )}

            {activeProfile?.myList?.length > 0 && (
              <MovieRow
                id="row-mylist"
                title="My List"
                items={activeProfile.myList}
              />
            )}

            <MovieRow
              id="row-originals"
              title="Netflix Originals"
              fetchUrl={requests.fetchNetflixOriginals}
              isLargeRow
            />
            <MovieRow
              id="row-trending"
              title="Trending Now"
              fetchUrl={requests.fetchTrending}
            />
            <MovieRow
              title="Top Rated"
              fetchUrl={requests.fetchTopRated}
            />
            <MovieRow
              title="Action Thrillers"
              fetchUrl={requests.fetchActionMovies}
            />
            <MovieRow
              title="Comedies"
              fetchUrl={requests.fetchComedyMovies}
            />
            <MovieRow
              title="Horror"
              fetchUrl={requests.fetchHorrorMovies}
            />
            <MovieRow
              title="Romance"
              fetchUrl={requests.fetchRomanceMovies}
            />
            <MovieRow
              title="Documentaries"
              fetchUrl={requests.fetchDocumentaries}
            />
          </div>
        </>
      )}
    </div>
  );
}