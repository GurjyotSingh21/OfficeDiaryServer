<<<<<<< HEAD
import supabase from "../../config/supabaseClient.js";
import { getUserById, updateUserProfile } from "../services/profile.service.js";
import {
  profileUpdateSchema,
  profileCompletionSchema,
} from "../validators/profile.validator.js";

=======
import supabase from '../../config/supabaseClient.js';
import { getUserById, updateUserProfile } from '../services/profile.service.js';
import { profileUpdateSchema, profileCompletionSchema } from '../validators/profile.validator.js';
import { getUsernameById } from '../services/profile.service.js';
//import { validate as isUUID } from 'uuid';
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408

const otpStore = {}; 

<<<<<<< HEAD
// 📄 GET /api/profile
=======
export const getUsernameController = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Requested ID:', id);

    const numericId = Number(id);
    if (isNaN(numericId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }

    const user = await getUsernameById(numericId); // should return { name, role }
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ name: user.name, role: user.role });
  } catch (err) {
    console.error('Username fetch error:', err.message);
    res.status(500).json({ message: 'Internal server error' });
  }
};


//📄 GET /api/profile
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408
export const getProfile = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    res.json({
      name: user.name,
      email: user.email,
<<<<<<< HEAD
      phoneNumber: user.phoneNumber || "",
      currentAddress: user.currentAddress || "",
      permanentAddress: user.permanentAddress || "",
      photoidurl: user.photoidurl || "",
      profilepic: user.profilepic || "",
      milestonePic: user.milestonePic || "",
=======
      phoneNumber: user.phoneNumber || '',
      currentAddress: user.currentAddress || '',
      permanentAddress: user.permanentAddress || '',
      photoidurl: user.photoidurl || '',
      profilepic: user.profilepic || '',
      milestonePic: user.milestonePic || '',
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408
      profileCompleted: user.profileCompleted || false,
      phoneVerified: user.phoneVerified || false,
    });
  } catch (err) {
<<<<<<< HEAD
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};

//  POST /api/profile/complete
=======
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};


// 🧩 POST /api/profile/complete
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408
export const completeProfile = async (req, res) => {
  const { error } = profileCompletionSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const {
    phoneNumber,
    currentAddress,
    permanentAddress,
    photoidurl,
    profilepic,
  } = req.body;
  const userId = req.user.id;

  const existing = await getUserById(userId);
  if (existing.profileCompleted) {
    return res.status(400).json({ message: "Profile already completed" });
  }

  await updateUserProfile(userId, {
    phoneNumber,
    currentAddress,
    permanentAddress,
    photoidurl,
    profilepic,
<<<<<<< HEAD
    profileCompleted: true,
=======
    profileCompleted: true
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408
  });

  res.json({ message: "Profile completed successfully" });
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
    res.json({ message: "Profile updated", user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: "Failed to update profile" });
  }
};

<<<<<<< HEAD
// PUT /api/profile/upload-pic
export const uploadprofilepic = async (req, res) => {
  const file = req.file;
  const userId = req.user.id;

  console.log("photo",file);

  if (
    !file ||
    !file.mimetype.startsWith("image/") ||
    file.size > 2 * 1024 * 1024
  ) {
    return res
      .status(400)
      .json({ message: "Invalid file. Must be JPG/PNG and under 2MB." });
=======
//🖼️ PUT /api/profile/upload-pic
export const uploadprofilepic = async (req, res) => {
  const file = req.file;
  const userId = req.user.id;

  if (!file || !file.mimetype.startsWith('image/') || file.size > 10 * 1024 * 1024) {
    return res.status(400).json({ message: 'Invalid file. Must be JPG/PNG and under 2MB.' });
  }

  const filePath = `user-${userId}/profile-${Date.now()}-${file.originalname}`;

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

    const profilepicUrl = publicUrlData.publicUrl;
    const updatedUser = await updateUserProfile(userId, { profilepic: profilepicUrl });

    res.json({ message: 'Profile picture updated', profilepic: profilepicUrl, user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: 'Unexpected error during upload', error: err.message });
  }
};

// 🏅 PUT /api/profile/upload-milestone
export const uploadMilestonePic = async (req, res) => {
  const file = req.file;
  const userId = req.user.id;

  if (!file || !file.mimetype.startsWith('image/') || file.size > 10 * 1024 * 1024) {
    return res.status(400).json({ message: 'Invalid file. Must be JPG/PNG and under 2MB.' });
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408
  }

  const filePath = `user-${userId}/profile-${Date.now()}-${file.originalname}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from('profile-pics')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (uploadError) {
      return res
        .status(500)
        .json({ message: "Upload failed", error: uploadError.message });
    }

    const { data: publicUrlData } = supabase.storage
      .from('profile-pics')
      .getPublicUrl(filePath);

    const profilepicUrl = publicUrlData.publicUrl;
    const updatedUser = await updateUserProfile(userId, {
      profilepic: profilepicUrl,
    });

    res.json({
      message: "Profile picture updated",
      profilepic: profilepicUrl,
      user: updatedUser,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Unexpected error during upload", error: err.message });
  }
};

<<<<<<< HEAD
// PUT /api/profile/upload-milestone
export const uploadMilestonePic = async (req, res) => {
  const file = req.file;
  const userId = req.user.id;

  if (
    !file ||
    !file.mimetype.startsWith("image/") ||
    file.size > 2 * 1024 * 1024 //2 mb
  ) {
    return res
      .status(400)
      .json({ message: "Invalid file. Must be an image and under 2MB." });
  }

  const filePath = `user-${userId}/milestone-${Date.now()}-${
    file.originalname
  }`;

  try {
    const { error: uploadError } = await supabase.storage
      .from('profile-pics')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (uploadError) {
      return res
        .status(500)
        .json({ message: "Upload failed", error: uploadError.message });
    }
    const { data: publicUrlData } = supabase.storage
      .from('profile-pics')
      .getPublicUrl(filePath);

    const milestonePicUrl = publicUrlData.publicUrl;
    const updatedUser = await updateUserProfile(userId, {
      milestonePic: milestonePicUrl,
    });

    res.json({
      message: "Milestone photo uploaded",
      milestonePic: milestonePicUrl,
      user: updatedUser,
    });
  } catch (err) {
    console.error("Full error stack:", err.stack);
    console.error("Error object:", err);
    res
      .status(500)
      .json({ message: "Unexpected error during upload", error: err.message });
  }
};

export const uploadPhotoId = async (req, res) => {
  const file = req.file;
  const userId = req.user.id;

  // Validate file type and size
  if (
    !file ||
    !file.mimetype.startsWith("image/") ||
    file.size > 2 * 1024 * 1024
  ) {
    return res.status(400).json({
      message: "Invalid file. Must be JPG/PNG and under 10MB.",
    });
  }
=======
export const uploadPhotoId = async (req, res) => {
  const file = req.file;
  const userId = req.user.id;

  // Validate file type and size
  if (
    !file ||
   !file.mimetype.startsWith('image/') ||
    file.size > 2 * 1024 * 1024
  ) {
    return res.status(400).json({
      message: 'Invalid file. Must be JPG/PNG and under 2MB.'
    });
  }

  // Generate unique file path
  const filePath = `user-${userId}/photo-id-${Date.now()}-${file.originalname}`;

  try {
    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('profile-pics') // or use a separate bucket like 'photo-ids'
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true
      });

    if (uploadError) {
      return res.status(500).json({
        message: 'Upload failed',
        error: uploadError.message
      });
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('profile-pics')
      .getPublicUrl(filePath);

    const photoidurl = publicUrlData.publicUrl;

    // Update user profile with correct DB column name
    const updatedUser = await updateUserProfile(userId, { photoidurl });

    res.json({
      message: 'Photo ID uploaded',
      photoidurl,
      user: updatedUser
    });
  } catch (err) {
    res.status(500).json({
      message: 'Unexpected error during upload',
      error: err.message
    });
  }
};
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408

  // Generate unique file path
  const filePath = `user-${userId}/photo-id-${Date.now()}-${file.originalname}`;

  try {
    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('profile-pics')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (uploadError) {
      return res.status(500).json({
        message: "Upload failed",
        error: uploadError.message,
      });
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('profile-pics')
      .getPublicUrl(filePath);

    const photoidurl = publicUrlData.publicUrl;

    // Update user profile with correct DB column name
    const updatedUser = await updateUserProfile(userId, { photoidurl });

    res.json({
      message: "Photo ID uploaded",
      photoidurl,
      user: updatedUser,
    });
  } catch (err) {
    res.status(500).json({
      message: "Unexpected error during upload",
      error: err.message,
    });
  }
};

// POST /api/profile/send-otp
export const sendOtp = async (req, res) => {
  const { phoneNumber } = req.body;

  const otp = Math.floor(100000 + Math.random() * 900000);
  otpStore[phoneNumber] = otp;

  //  Return OTP in response for frontend testing
  res.json({
    message: "OTP sent successfully",
    otp: otp.toString(), // expose for testing
  });
};

// POST /api/profile/verify-otp
export const verifyOtp = async (req, res) => {
  const { phoneNumber, otp } = req.body;
  if (otpStore[phoneNumber] !== parseInt(otp)) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

  await updateUserProfile(req.user.id, { phoneVerified: true });
  delete otpStore[phoneNumber];

  res.json({ message: "Phone verified" });
};