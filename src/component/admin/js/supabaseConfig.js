// supabaseConfig.js
const SUPABASE_URL = "https://ieqyeyiswztykolbcrzm.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImllcXlleWlzd3p0eWtvbGJjcnptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjExNTc1MzEsImV4cCI6MjA3NjczMzUzMX0.W6bmV3swRW_ZUqRDAMtTy1S9OVdhl7u8l5YEZdusDNo";

// تصدير كائن Supabase - استخدم النسخة العامة من window
export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log("✅ Supabase تم تهيئته بنجاح");
