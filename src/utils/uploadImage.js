<<<<<<< HEAD
import supabase from '../config/supabaseClient.js';
import { v4 as uuidv4 } from 'uuid';

const BUCKET_NAME = 'documents';

export const uploadImage = async ({ buffer, filename, mimetype }) => {
  const ext = filename.split('.').pop();
=======
import supabase from "../config/supabaseClient.js";
import { v4 as uuidv4 } from "uuid";

const BUCKET_NAME = "documents";

export const uploadImage = async ({ buffer, filename, mimetype }) => {
  const ext = filename.split(".").pop();
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408
  const uniqueName = `${uuidv4()}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(uniqueName, buffer, {
      contentType: mimetype,
<<<<<<< HEAD
      upsert: false
=======
      upsert: false,
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408
    });

  if (error) throw new Error(`Supabase upload failed: ${error.message}`);

<<<<<<< HEAD
  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(uniqueName);
=======
  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(uniqueName);
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408

  return data.publicUrl;
};
