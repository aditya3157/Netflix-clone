import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const AVATARS = [
  'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png',
  'https://wallpapers.com/images/hd/netflix-profile-pictures-1000-x-1000-88wkdmjrorckekha.jpg',
  'https://i.pinimg.com/originals/34/62/d2/3462d27440aa255b1c314ff16f4732b7.png',
  'https://i.pinimg.com/originals/ba/d7/86/bad786dfe4f22755211a89421398c84b.jpg',
];

export default function ProfilesPage() {
  const { user, selectProfile, loadUser } = useAuth();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [isKids, setIsKids] = useState(false);
  const navigate = useNavigate();

  const handleChooseProfile = (profileId) => {
    selectProfile(profileId);
    navigate('/browse');
  };

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.post('/profiles', {
      name: name.trim(),
      avatar: selectedAvatar,
      isKids,
    });
    setName('');
    setIsKids(false);
    setAdding(false);
    await loadUser();
  };

  return (
    <div className="min-h-screen bg-[#141414] flex flex-col items-center justify-center px-6 py-12">
      <h1 className="text-3xl sm:text-5xl font-medium text-white mb-10 text-center">
        {adding ? 'Add Profile' : "Who's watching?"}
      </h1>

      {!adding ? (
        <>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 max-w-4xl">
            {user?.profiles?.map((profile) => (
              <button
                key={profile._id}
                type="button"
                onClick={() => handleChooseProfile(profile._id)}
                className="group flex flex-col items-center gap-3 cursor-pointer focus:outline-none"
              >
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-md overflow-hidden border-2 border-transparent group-hover:border-white transition">
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    onError={(e) => {
                      e.currentTarget.src =
                      'https://wallpapers.com/images/hd/netflix-profile-pictures-1000-x-1000-88wkdmjrorckekha.jpg';
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-neutral-400 group-hover:text-white text-base sm:text-lg transition">
                  {profile.name}
                </span>
              </button>
            ))}

            {(user?.profiles?.length || 0) < 5 && (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="group flex flex-col items-center gap-3 cursor-pointer"
              >
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-md bg-neutral-900 group-hover:bg-neutral-200 flex items-center justify-center transition">
                  <PlusCircle className="w-12 h-12 text-neutral-400 group-hover:text-neutral-900 transition" />
                </div>
                <span className="text-neutral-400 group-hover:text-white text-base sm:text-lg transition">
                  Add Profile
                </span>
              </button>
            )}
          </div>
        </>
      ) : (
        <form
          onSubmit={handleCreateProfile}
          className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-md p-6 space-y-5"
        >
          <div>
            <label className="block text-sm text-neutral-300 mb-2">Profile Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aditya, Guest"
              required
              className="w-full bg-neutral-800 text-white rounded px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-white"
            />
          </div>

          <div>
            <label className="block text-sm text-neutral-300 mb-2">Choose Avatar</label>
            <div className="grid grid-cols-4 gap-3">
              {AVATARS.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setSelectedAvatar(url)}
                  className={`rounded overflow-hidden border-2 cursor-pointer ${
                    selectedAvatar === url ? 'border-white' : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={url} alt="Avatar option" className="w-full h-16 object-cover" />
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isKids}
              onChange={(e) => setIsKids(e.target.checked)}
              className="w-4 h-4 accent-[#E50914]"
            />
            Kids profile?
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="bg-white text-black font-semibold px-5 py-2 rounded hover:bg-neutral-200 transition cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="border border-neutral-600 text-neutral-300 px-5 py-2 rounded hover:border-white hover:text-white transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}