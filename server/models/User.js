import mongoose from 'mongoose';

const continueWatchingSchema = new mongoose.Schema({
  movieId: { type: String, required: true },
  title: { type: String, required: true },
  backdrop_path: { type: String },
  poster_path: { type: String },
  media_type: { type: String, default: 'movie' },
  progressSeconds: { type: Number, default: 0 },
  durationSeconds: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
});

const profileSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  avatar: {
    type: String,
    default: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png',
  },
  isKids: { type: Boolean, default: false },
  myList: [
    {
      id: { type: Number, required: true },
      title: String,
      name: String,
      backdrop_path: String,
      poster_path: String,
      media_type: { type: String, default: 'movie' },
      vote_average: Number,
      release_date: String,
      first_air_date: String,
      overview: String,
    },
  ],
  continueWatching: [continueWatchingSchema],
});

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    profiles: [profileSchema],
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);