import supabase from '../../config/db.js';
import { getUserById, updateUserProfile } from '../services/profile.service.js';
import { profileUpdateSchema, profileCompletionSchema } from '../validators/profile.validator.js';
import { getUsernameById } from '../services/profile.service.js';
//import { validate as isUUID } from 'uuid';

const otpStore = {}; // Temporary in-memory store for OTPs
export const getUsernameController = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Requested ID:', id);

    const numericId = Number(id);
    if (isNaN(numericId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }

    const username = await getUsernameById(numericId);
    if (!username) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ username });
  } catch (err) {
    console.error('Username fetch error:', err.message);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 📄 GET /api/profile
// export const getProfile = async (req, res) => {
//   try {
//     const user = await getUserById(req.user.id);
//     res.json({
//       name: user.name,
//       email: user.email,
//       phoneNumber: user.phoneNumber || '',
//       currentAddress: user.currentAddress || '',
//       permanentAddress: user.permanentAddress || '',
//       // photoidurl: user.photoidurl || '',
//       // profilepic: user.profilepic || '',
//       milestonePic: user.milestonePic || '',
//       profileCompleted: user.profileCompleted || false,
//       phoneVerified: user.phoneVerified || false
//     });
//   } catch (err) {
//     res.status(500).json({ message: 'Failed to fetch profile' });
//   }
// };
export const getProfile = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);

    console.log('Fetched user:', user); // 🔍 Debug log

    res.json({
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber || '',
      currentAddress: user.currentAddress || '',
      permanentAddress: user.permanentAddress || '',
      milestonePic: user.milestonePic || '',
      profileCompleted: user.profileCompleted || false,
      phoneVerified: user.phoneVerified || false
    });
  } catch (err) {
    console.error('Profile fetch error:', err.message);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};



// 🧩 POST /api/profile/complete
export const completeProfile = async (req, res) => {
  const { error } = profileCompletionSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const { phoneNumber, currentAddress, permanentAddress, photoidurl, profilepic } = req.body;
  const userId = req.user.id;

  const existing = await getUserById(userId);
  if (existing.profileCompleted) {
    return res.status(400).json({ message: 'Profile already completed' });
  }

  await updateUserProfile(userId, {
    phoneNumber,
    currentAddress,
    permanentAddress,
    // photoidurl,
    // profilepic,
    profileCompleted: true
  });

  res.json({ message: 'Profile completed successfully' });
};

// ✏️ PATCH /api/profile/edit
export const updateProfile = async (req, res) => {
  const { error } = profileUpdateSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const { phoneNumber, currentAddress, milestonePic } = req.body;
  const updates = {};
  if (phoneNumber) updates.phoneNumber = phoneNumber;
  if (currentAddress) updates.currentAddress = currentAddress;
  if (milestonePic) updates.milestonePic = milestonePic;

  try {
    const updatedUser = await updateUserProfile(req.user.id, updates);
    res.json({ message: 'Profile updated', user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

// 🖼️ PUT /api/profile/upload-pic
// export const uploadprofilepic = async (req, res) => {
//   const file = req.file;
//   const userId = req.user.id;

//   if (!file || !['image/jpeg', 'image/png'].includes(file.mimetype) || file.size > 10 * 1024 * 1024) {
//     return res.status(400).json({ message: 'Invalid file. Must be JPG/PNG and under 2MB.' });
//   }

//   const filePath = `user-${userId}/profile-${Date.now()}-${file.originalname}`;

//   try {
//     const { error: uploadError } = await supabase.storage
//       .from('profile-pics')
//       .upload(filePath, file.buffer, {
//         contentType: file.mimetype,
//         upsert: true
//       });

//     if (uploadError) {
//       return res.status(500).json({ message: 'Upload failed', error: uploadError.message });
//     }

//     const { data: publicUrlData } = supabase.storage
//       .from('profile-pics')
//       .getPublicUrl(filePath);

//     const profilepicUrl = publicUrlData.publicUrl;
//     const updatedUser = await updateUserProfile(userId, { profilepic: profilepicUrl });

//     res.json({ message: 'Profile picture updated', profilepic: profilepicUrl, user: updatedUser });
//   } catch (err) {
//     res.status(500).json({ message: 'Unexpected error during upload', error: err.message });
//   }
// };

// 🏅 PUT /api/profile/upload-milestone
export const uploadMilestonePic = async (req, res) => {
  const file = req.file;
  const userId = req.user.id;

  if (!file || !['image/jpeg', 'image/png'].includes(file.mimetype) || file.size > 10 * 1024 * 1024) {
    return res.status(400).json({ message: 'Invalid file. Must be JPG/PNG and under 2MB.' });
  }

  const filePath = `user-${userId}/milestone-${Date.now()}-${file.originalname}`;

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

    const milestonePicUrl = publicUrlData.publicUrl;
    const updatedUser = await updateUserProfile(userId, { milestonePic: milestonePicUrl });

    res.json({ message: 'Milestone photo uploaded', milestonePic: milestonePicUrl, user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: 'Unexpected error during upload', error: err.message });
  }
};

// export const uploadPhotoId = async (req, res) => {
//   const file = req.file;
//   const userId = req.user.id;

//   // Validate file type and size
//   if (
//     !file ||
//     !['image/jpeg', 'image/png'].includes(file.mimetype) ||
//     file.size > 2 * 1024 * 1024
//   ) {
//     return res.status(400).json({
//       message: 'Invalid file. Must be JPG/PNG and under 2MB.'
//     });
//   }

//   // Generate unique file path
//   const filePath = `user-${userId}/photo-id-${Date.now()}-${file.originalname}`;

//   try {
//     // Upload to Supabase Storage
//     const { error: uploadError } = await supabase.storage
//       .from('profile-pics') // or use a separate bucket like 'photo-ids'
//       .upload(filePath, file.buffer, {
//         contentType: file.mimetype,
//         upsert: true
//       });

//     if (uploadError) {
//       return res.status(500).json({
//         message: 'Upload failed',
//         error: uploadError.message
//       });
//     }

//     // Get public URL
//     const { data: publicUrlData } = supabase.storage
//       .from('profile-pics')
//       .getPublicUrl(filePath);

//     const photoidurl = publicUrlData.publicUrl;

//     // Update user profile with correct DB column name
//     const updatedUser = await updateUserProfile(userId, { photoidurl });

//     res.json({
//       message: 'Photo ID uploaded',
//       photoidurl,
//       user: updatedUser
//     });
//   } catch (err) {
//     res.status(500).json({
//       message: 'Unexpected error during upload',
//       error: err.message
//     });
//   }
// };

// 📲 POST /api/profile/send-otp
export const sendOtp = async (req, res) => {
  const { phoneNumber } = req.body;

  const otp = Math.floor(100000 + Math.random() * 900000);
  otpStore[phoneNumber] = otp;

  // ✅ Return OTP in response for frontend testing
  res.json({
    message: 'OTP sent successfully',
    otp: otp.toString() // expose for testing
  });
};


// 📲 POST /api/profile/verify-otp
export const verifyOtp = async (req, res) => {
  const { phoneNumber, otp } = req.body;
  if (otpStore[phoneNumber] !== parseInt(otp)) {
    return res.status(400).json({ message: 'Invalid OTP' });
  }

  await updateUserProfile(req.user.id, { phoneVerified: true });
  delete otpStore[phoneNumber];

  res.json({ message: 'Phone verified' });
};
