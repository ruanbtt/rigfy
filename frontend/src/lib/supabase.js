import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

console.log("Supabase Client Init - URL:", supabaseUrl ? "Defined" : "UNDEFINED");
console.log("Supabase Client Init - Key:", supabaseAnonKey ? "Defined" : "UNDEFINED");

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("CRITICAL: Supabase credentials missing! Check your .env file and build process.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
