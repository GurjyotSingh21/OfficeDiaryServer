import supabase from '../../config/supabaseClient.js';
import { getUserById, updateUserProfile } from '../services/profile.service.js';
import { profileUpdateSchema, profileCompletionSchema } from '../validators/profile.validator.js';
import { getUsernameById } from '../services/profile.service.js';
//import { validate as isUUID } from 'uuid';
import { sendOtpViaFast2SMS } from '../services/smsService.js';
import { sendEmail } from '../../utils/mailer.js';


const otpStore = new Map();

// 📲 POST /api/profile/send-otp
export const sendOtp = async (req, res) => {
  const { identifier } = req.body; // can be phone or email
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  otpStore.set(identifier, {
    code: otp,
    expiresAt: Date.now() + 5 * 60 * 1000
  });

  const isPhone = /^[6-9]\d{9}$/.test(identifier);
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);

  if (isPhone) {
    const success = await sendOtpViaFast2SMS(identifier, otp);
    return res.json({
      message: success ? 'OTP sent to phone' : 'OTP generated, but SMS failed'
    });
  }

  if (isEmail) {
    await sendEmail(identifier, 'Your OTP', `Your OTP is ${otp}`);
    return res.json({ message: 'OTP sent to email' });
  }

  return res.status(400).json({ message: 'Invalid phone or email format' });
};




// 📲 POST /api/profile/verify-otp
export const verifyOtp = async (req, res) => {
  const { identifier, otp } = req.body; // can be phone or email
  const entry = otpStore.get(identifier);

  if (!entry) {
    return res.status(400).json({ message: 'No OTP found for this input' });
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(identifier);
    return res.status(410).json({ message: 'OTP expired. Please request a new one.' });
  }

  if (entry.code !== parseInt(otp)) {
    return res.status(401).json({ message: 'Invalid OTP. Please try again.' });
  }

  // Optional: update user profile if identifier is phone/email
  if (req.user?.id) {
    const updateField = /^[6-9]\d{9}$/.test(identifier)
      ? { phoneVerified: true }
      : { emailVerified: true };

    await updateUserProfile(req.user.id, updateField);
  }

  otpStore.delete(identifier);
  res.json({ message: 'OTP verified successfully' });
};







const generateEmployeeId = ({ name, dateOfBirth, dateOfJoining, userId }) => {
  const initials = name
    .trim()
    .split(/\s+/)
    .map(word => word[0].toUpperCase())
    .join('');

  const dob = new Date(dateOfBirth);
  const doj = new Date(dateOfJoining);

  const dobCode = `${dob.getDate()}${dob.getMonth() + 1}`;
  const dojCode = `${doj.getDate()}${doj.getMonth() + 1}`;

  return `${initials}${dobCode}${dojCode}${userId}`;
};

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
export const getProfile = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    res.json({
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber || '',
      currentAddress: user.currentAddress || '',
      permanentAddress: user.permanentAddress || '',
      photoidurl: user.photoidurl || '',
      profilepic: user.profilepic || '',
      milestonePic: user.milestonePic || '',
      profileCompleted: user.profileCompleted || false,
      phoneVerified: user.phoneVerified || false,
      dateOfBirth: user.dateOfBirth || '',
      dateOfJoining: user.dateOfJoining || '',
      employeeId: user.employee_id || ''
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};



// 🧩 POST /api/profile/complete
export const completeProfile = async (req, res) => {
  const { error } = profileCompletionSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const {
    phoneNumber,
    currentAddress,
    permanentAddress,
    photoidurl,
    profilepic,
    dateOfBirth
  } = req.body;

  const userId = req.user.id;
  const existing = await getUserById(userId);
  if (existing.profileCompleted) {
    return res.status(400).json({ message: "Profile already completed" });
  }

  const employeeId = generateEmployeeId({
    name: existing.name,
    dateOfBirth,
    dateOfJoining: existing.dateOfJoining,
    userId
  });

  await updateUserProfile(userId, {
  phoneNumber,
  currentAddress,
  permanentAddress,
  photoidurl,
  profilepic,
  dateOfBirth,                     // ✅ matches fieldMap
  profileCompleted: true,
  employeeId  
  });

  res.json({ message: "Profile completed successfully", employeeId });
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

