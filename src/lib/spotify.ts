// src/app/lib/spotify.ts
const CLIENT_ID = "eb590be74c674aaa949ebc31c5e91623";
const CLIENT_SECRET = "e3c979ed6b564daebedaf59c325b1f83";
let accessToken = "";
let tokenExpirationTime = 0;

// Get Spotify Access Token
async function getAccessToken() {
  if (accessToken && Date.now() < tokenExpirationTime) {
    return accessToken;
  }

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + btoa(CLIENT_ID + ":" + CLIENT_SECRET),
    },
    body: "grant_type=client_credentials",
  });

  const data = await response.json();
  accessToken = data.access_token;
  tokenExpirationTime = Date.now() + data.expires_in * 1000;

  return accessToken;
}

// Search for tracks on Spotify
export async function searchSpotifyTracks(query: string, limit: number = 50) {
  const token = await getAccessToken();

  const response = await fetch(
    `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();
  return data.tracks.items;
}

// Get popular tracks by genre/category
export async function getPopularTracks(category: string = "hindi", limit: number = 50) {
  const token = await getAccessToken();

  const response = await fetch(
    `https://api.spotify.com/v1/search?q=${category}&type=track&limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();
  return data.tracks.items;
}

// Get multiple categories of songs - 250+ songs
export async function getMultipleCategorySongs() {
  const categories = [
    "bollywood hits",
    "arijit singh",
    "ed sheeran",
    "the weeknd",
    "taylor swift",
    "pop hits 2024",
    "rock hits",
    "hip hop",
  ];

  const allSongs: any[] = [];

  for (const category of categories) {
    try {
      // Increase limit per category to 40 or 50
      const tracks = await getPopularTracks(category, 40);
      allSongs.push(...tracks);
    } catch (error) {
      console.error(`Error fetching ${category}:`, error);
    }
  }

  // Remove duplicates by Spotify ID
  const uniqueSongs = Array.from(new Map(allSongs.map(s => [s.id, s])).values());

  // Slice to 250 if more than 250
  return uniqueSongs.slice(0, 300);
}

// Format Spotify track data for Firebase
export function formatSpotifyTrack(spotifyTrack: any) {
  return {
    title: spotifyTrack.name,
    artist: spotifyTrack.artists.map((a: any) => a.name).join(", "),
    cover_image_url: spotifyTrack.album.images[0]?.url || "https://via.placeholder.com/500",
    audio_url: spotifyTrack.preview_url || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    spotify_id: spotifyTrack.id,
    spotify_uri: spotifyTrack.uri,
    duration_ms: spotifyTrack.duration_ms,
    album: spotifyTrack.album.name,
    release_date: spotifyTrack.album.release_date,
  };
}
