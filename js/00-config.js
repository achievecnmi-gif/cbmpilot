// js/00-config.js
// Supabase Configuration and Global Constants

const SUPA_URL = "https://uzraihdztcuywykmoodv.supabase.co";
const SUPA_KEY = "sb_publishable_M5oXpskHjCMwpbF8HjhQlg_3NsqeWxj";

// Initialize Supabase client 
// (This relies on the Supabase CDN script being loaded first in index.html)
const sb = window.supabase.createClient(SUPA_URL, SUPA_KEY);

// Fallback passage used only if the probe_bank database is empty or fails to load
const PLACEHOLDER_PASSAGE = "The old house sat at the top of the hill. It had a bright red door and a small garden. Every morning, a little bird would sing in the tall tree. One day, a young boy named Leo found a key in the grass. He put the key in the red door. The door opened with a loud creak. Inside, the house was dark and dusty. Leo saw a wooden box on the table. He opened the box and found a shiny gold coin. He smiled and put the coin in his pocket. Then he ran home to tell his mother about the key. The sun was setting as he walked down the path. He could not wait to show her the treasure.";
