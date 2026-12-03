import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   POST /api/profiles (Add a new profile, max 5)
router.post('/', protect, async (req, res) => {
  try {
    const { name, avatar, isKids } = req.body;
    const user = await User.findById(req.user._id);

    if (user.profiles.length >= 5) {
      return res.status(400).json({ message: 'Maximum 5 profiles allowed' });
    }

    user.profiles.push({
      name,
      avatar: avatar || 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png',
      isKids: Boolean(isKids),
    });

    await user.save();
    res.status(201).json(user.profiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/profiles/:profileId
router.delete('/:profileId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.profiles.length <= 1) {
      return res.status(400).json({ message: 'Cannot delete the last profile' });
    }

    user.profiles = user.profiles.filter(
      (p) => p._id.toString() !== req.params.profileId
    );
    await user.save();
    res.json(user.profiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/profiles/:profileId/mylist (Toggle movie in My List)
router.post('/:profileId/mylist', protect, async (req, res) => {
  try {
    const { movie } = req.body;
    const user = await User.findById(req.user._id);
    const profile = user.profiles.id(req.params.profileId);

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const existingIndex = profile.myList.findIndex((item) => item.id === movie.id);

    if (existingIndex > -1) {
      profile.myList.splice(existingIndex, 1);
    } else {
      profile.myList.unshift(movie);
    }

    await user.save();
    res.json(profile.myList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/profiles/:profileId/progress (Save Continue Watching progress)
router.post('/:profileId/progress', protect, async (req, res) => {
  try {
    const { movieId, title, backdrop_path, poster_path, media_type, progressSeconds, durationSeconds } = req.body;
    const user = await User.findById(req.user._id);
    const profile = user.profiles.id(req.params.profileId);

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const existingIndex = profile.continueWatching.findIndex(
      (item) => item.movieId === String(movieId)
    );

    if (existingIndex > -1) {
      profile.continueWatching[existingIndex].progressSeconds = progressSeconds;
      profile.continueWatching[existingIndex].durationSeconds = durationSeconds;
      profile.continueWatching[existingIndex].updatedAt = Date.now();
    } else {
      profile.continueWatching.unshift({
        movieId: String(movieId),
        title,
        backdrop_path,
        poster_path,
        media_type,
        progressSeconds,
        durationSeconds,
      });
    }

    await user.save();
    res.json(profile.continueWatching);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;