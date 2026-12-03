import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ searchQuery, setSearchQuery }) {
  const [scrolled, setScrolled] = useState(false);
  const { activeProfile, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 px-4 sm:px-10 py-3.5 flex items-center justify-between ${
        scrolled ? 'bg-[#141414] shadow-lg' : 'bg-gradient-to-b from-black/85 to-transparent'
      }`}
    >
      <div className="flex items-center gap-6 sm:gap-8">
        <Link
          to="/browse"
          onClick={() => setSearchQuery && setSearchQuery('')}
          className="text-2xl sm:text-3xl font-black tracking-wider text-[#E50914] select-none"
        >
          NETFLIX
        </Link>

        <div className="hidden md:flex items-center gap-5 text-sm text-neutral-200">
          <button
            type="button"
            onClick={() => {
              setSearchQuery && setSearchQuery('');
              navigate('/browse');
            }}
            className="hover:text-neutral-300 transition cursor-pointer"
          >
            Home
          </button>
          <a href="#row-trending" className="hover:text-neutral-300 transition">
            Trending
          </a>
          <a href="#row-originals" className="hover:text-neutral-300 transition">
            Originals
          </a>
          <a href="#row-mylist" className="hover:text-neutral-300 transition">
            My List
          </a>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {setSearchQuery && (
          <div className="flex items-center bg-black/75 border border-neutral-700 focus-within:border-white rounded px-2.5 py-1">
            <Search className="w-4 h-4 text-neutral-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Titles, genres..."
              className="bg-transparent text-sm text-white placeholder-neutral-400 w-28 sm:w-48 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-neutral-400 hover:text-white ml-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {activeProfile && (
          <button
            type="button"
            onClick={() => navigate('/profiles')}
            title={`Switch profile (${activeProfile.name})`}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <img
              src={activeProfile.avatar}
              alt={activeProfile.name}
              onError={(e) => {
                e.currentTarget.src =
                    'https://wallpapers.com/images/hd/netflix-profile-pictures-1000-x-1000-88wkdmjrorckekha.jpg';
              }}
              className="w-8 h-8 rounded object-cover border border-transparent group-hover:border-white"
            />
          </button>
        )}

        <button
          type="button"
          onClick={handleLogout}
          title="Sign Out"
          className="text-neutral-300 hover:text-white p-1.5 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
}