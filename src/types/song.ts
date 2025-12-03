// src/types/song.ts

export interface Song {
  id: string;
  title: string;
  artist: string;
  cover_image_url: string;
  audio_url: string;
  user_id: string;
  created_at: string;
  
  // Optional Spotify fields
  spotify_id?: string;
  album?: string;
  duration_ms?: number;
  release_date?: string;
}