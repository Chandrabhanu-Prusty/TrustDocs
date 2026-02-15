import { createClient } from "@supabase/supabase-js";

import dotenv from "dotenv";
dotenv.config();

// Extended timeout configuration for slow/unstable connections
const supabaseOptions = {
  auth: {
    autoRefreshToken: true,
    persistSession: false,
    detectSessionInUrl: false
  },
  global: {
    fetch: (...args) => {
      // Custom fetch with extended timeout
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      return fetch(args[0], {
        ...args[1],
        signal: controller.signal
      }).finally(() => clearTimeout(timeout));
    }
  }
};

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  supabaseOptions
);

// Test connection on startup
supabase.auth.getSession()
  .then(() => console.log('✅ Supabase connected successfully'))
  .catch(err => console.error('⚠️  Supabase connection issue:', err.message));

export default supabase;
