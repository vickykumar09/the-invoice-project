import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://htlnuxwyrtfrfhtcwmjp.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0bG51eHd5cnRmcmZodGN3bWpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2NjE0MTcsImV4cCI6MjA3MjIzNzQxN30.3GQe2CtlXWwqL1NeMc8YL1ldVntUpE5AZ3b9fyCB8Gc"

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})