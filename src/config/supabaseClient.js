import { createClient } from '@supabase/supabase-js';
import dotenv from "dotenv";

dotenv.config();
const supabaseUrl = process.env.OMS_SUPABASE_URL;
const supabaseKey = process.env.OMS_SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase environment variables are missing');
}

const supabase = createClient(supabaseUrl, supabaseKey);
export default supabase;
