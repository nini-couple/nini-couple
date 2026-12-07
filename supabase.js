
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 
  'https://vndtzwdznnuacfcanhne.supabase.co';

const SUPABASE_PUBLISHABLE_KEY = 
  'sb_publishable_G_x_8XtQuCDBfg8oMRxiWA_AkKcDQQp';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
