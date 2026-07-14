import { createClient } from '@supabase/supabase-js'

// 1. Lấy các biến môi trường từ file .env (Cú pháp riêng của Vite)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Cảnh báo an toàn nếu bạn quên chưa điền file .env
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Lỗi: Thiếu cấu hình Supabase URL hoặc Anon Key trong file .env!')
}

// 2. Khởi tạo Supabase Client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)