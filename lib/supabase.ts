
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://eywxgeqesqumclbpdbbg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5d3hnZXFlc3F1bWNsYnBkYmJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzNzU1OTQsImV4cCI6MjA4NTk1MTU5NH0.qgpAXwROJl1KI6-8bI3wrDjyS_22a2glqSKfw5sMHpM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
