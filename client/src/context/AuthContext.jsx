import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [activeProfileId, setActiveProfileId] = useState(
    localStorage.getItem('netflix_active_profile') || null
  );
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    const token = localStorage.getItem('netflix_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data);
      const savedProfile = localStorage.getItem('netflix_active_profile');
      if (savedProfile && data.profiles?.some((p) => p._id === savedProfile)) {
        setActiveProfileId(savedProfile);
      } else if (data.profiles?.length > 0) {
        setActiveProfileId(data.profiles[0]._id);
        localStorage.setItem('netflix_active_profile', data.profiles[0]._id);
      }
    } catch {
      localStorage.removeItem('netflix_token');
      localStorage.removeItem('netflix_active_profile');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('netflix_token', data.token);
    setUser(data);
    if (data.profiles?.length > 0) {
      setActiveProfileId(data.profiles[0]._id);
      localStorage.setItem('netflix_active_profile', data.profiles[0]._id);
    }
    return data;
  };

  const register = async (email, password) => {
    const { data } = await api.post('/auth/register', { email, password });
    localStorage.setItem('netflix_token', data.token);
    setUser(data);
    if (data.profiles?.length > 0) {
      setActiveProfileId(data.profiles[0]._id);
      localStorage.setItem('netflix_active_profile', data.profiles[0]._id);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('netflix_token');
    localStorage.removeItem('netflix_active_profile');
    setUser(null);
    setActiveProfileId(null);
  };

  const selectProfile = (profileId) => {
    setActiveProfileId(profileId);
    localStorage.setItem('netflix_active_profile', profileId);
  };

  const activeProfile =
    user?.profiles?.find((p) => p._id === activeProfileId) ||
    user?.profiles?.[0] ||
    null;

  const toggleMyList = async (movie) => {
    if (!activeProfile) return;
    const { data } = await api.post(`/profiles/${activeProfile._id}/mylist`, {
      movie: {
        id: movie.id,
        title: movie.title || '',
        name: movie.name || '',
        backdrop_path: movie.backdrop_path || '',
        poster_path: movie.poster_path || '',
        media_type: movie.media_type || (movie.first_air_date ? 'tv' : 'movie'),
        vote_average: movie.vote_average || 0,
        release_date: movie.release_date || '',
        first_air_date: movie.first_air_date || '',
        overview: movie.overview || '',
      },
    });
    setUser((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p._id === activeProfile._id ? { ...p, myList: data } : p
      ),
    }));
  };

  const saveProgress = async (progressPayload) => {
    if (!activeProfile) return;
    const { data } = await api.post(
      `/profiles/${activeProfile._id}/progress`,
      progressPayload
    );
    setUser((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p._id === activeProfile._id ? { ...p, continueWatching: data } : p
      ),
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeProfile,
        loading,
        login,
        register,
        logout,
        selectProfile,
        toggleMyList,
        saveProgress,
        loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);