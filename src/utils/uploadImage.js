import supabase from '../config/supabaseClient.js';
import { v4 as uuidv4 } from 'uuid';

const BUCKET_NAME = 'documents';

export const uploadImage = async ({ buffer, filename, mimetype }) => {
  const ext = filename.split('.').pop();
  const uniqueName = `${uuidv4()}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(uniqueName, buffer, {
      contentType: mimetype,
      upsert: false
    });

  if (error) throw new Error(`Supabase upload failed: ${error.message}`);

  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(uniqueName);

  return data.publicUrl;
};
