import supabase from '../../config/db.js';
import { getUserById, updateUserProfile } from '../services/profile.service.js';
import { profileUpdateSchema } from '../validators/profile.validator.js';

// 📄 GET /api/profile
export const getProfile = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    res.json({
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber || '',
      profilePic: user.profilePic || ''
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};

// ✏️ PUT /api/profile
export const updateProfile = async (req, res) => {
  const { error } = profileUpdateSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const { phoneNumber, profilePic } = req.body;
    const updatedUser = await updateUserProfile(req.user.id, { phoneNumber, profilePic });
    res.json({ message: 'Profile updated', user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

// 🖼️ PUT /api/profile/upload-pic
export const uploadProfilePic = async (req, res) => {
  const file = req.file;
  const userId = req.user.id;

  if (!file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const filePath = `user-${userId}/${Date.now()}-${file.originalname}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from('profile-pics')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true
      });

    if (uploadError) {
      return res.status(500).json({ message: 'Upload failed', error: uploadError.message });
    }

    const { data: publicUrlData } = supabase.storage
      .from('profile-pics')
      .getPublicUrl(filePath);

    const profilePicUrl = publicUrlData.publicUrl;

    const updatedUser = await updateUserProfile(userId, { profilePic: profilePicUrl });

    res.json({ message: 'Profile picture updated', profilePic: profilePicUrl, user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: 'Unexpected error during upload', error: err.message });
  }
};
