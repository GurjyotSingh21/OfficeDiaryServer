import db from '../../config/db.js'; // Supabase or PostgreSQL client

export const getUserById = async (id) => {
  const { data, error } = await db
    .from('users')
    .select('id, name, email, phoneNumber, profilePic')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

export const updateUserProfile = async (id, updates) => {
  const { data, error } = await db
    .from('users')
    .update(updates)
    .eq('id', id)
    .select('id, name, email, phoneNumber, profilePic')
    .single();

  if (error) throw error;
  return data;
};
