import { createClient } from '@supabase/supabase-js'

// Preencha com as credenciais do seu projeto Supabase (ver README)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'SUA_URL_AQUI'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'SUA_CHAVE_AQUI'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
