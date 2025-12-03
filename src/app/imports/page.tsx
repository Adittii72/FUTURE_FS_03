"use client";

import React, { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../../../firebase/config";
import FrontendLayout from "@/layouts/FrontendLayout";
import useUserSession from "../../../custom-hooks/useUserSession";
import { getMultipleCategorySongs, formatSpotifyTrack } from "../../lib/spotify";

function SpotifyImportContent() {
  const { user } = useUserSession();
  const [importing, setImporting] = useState(false);
  const [fetchingFromSpotify, setFetchingFromSpotify] = useState(false);
  const [progress, setProgress] = useState(0);
  const [successCount, setSuccessCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [spotifySongs, setSpotifySongs] = useState<any[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, message]);
  };

  // Step 1: Fetch songs from Spotify
  const fetchFromSpotify = async () => {
    setFetchingFromSpotify(true);
    setLogs([]);
    addLog("🎵 Fetching songs from Spotify API...");

    try {
      const tracks = await getMultipleCategorySongs();
      const formattedTracks = tracks
        .map(formatSpotifyTrack)
        .filter((track): track is NonNullable<typeof track> => track !== null); // Remove songs without preview
      
      setSpotifySongs(formattedTracks);
      addLog(`✅ Fetched ${formattedTracks.length} songs with REAL 30-second previews from Spotify!`);
      addLog(`ℹ️  Songs without preview audio were automatically skipped.`);
      addLog("👇 Click 'Import to Firebase' to save these songs to your database.");
    } catch (error: any) {
      addLog(`❌ Error fetching from Spotify: ${error.message}`);
    } finally {
      setFetchingFromSpotify(false);
    }
  };

  // Step 2: Import to Firebase
  const handleImportToFirebase = async () => {
    if (!user) {
      addLog("❌ Please login first!");
      return;
    }

    if (spotifySongs.length === 0) {
      addLog("❌ No songs to import! Fetch from Spotify first.");
      return;
    }

    setImporting(true);
    setProgress(0);
    setSuccessCount(0);
    setErrorCount(0);
    setCompleted(false);

    addLog(`🚀 Starting import of ${spotifySongs.length} songs to Firebase...`);

    let success = 0;
    let errors = 0;

    for (let i = 0; i < spotifySongs.length; i++) {
      const song = spotifySongs[i];

      try {
        await addDoc(collection(db, "songs"), {
          title: song.title,
          artist: song.artist,
          cover_image_url: song.cover_image_url,
          audio_url: song.audio_url,
          spotify_id: song.spotify_id,
          album: song.album,
          duration_ms: song.duration_ms,
          user_id: user.uid,
          created_at: new Date().toISOString(),
        });

        success++;
        setSuccessCount(success);
        addLog(`✅ ${i + 1}/${spotifySongs.length}: Added "${song.title}" by ${song.artist}`);
      } catch (error: any) {
        errors++;
        setErrorCount(errors);
        addLog(`❌ ${i + 1}/${spotifySongs.length}: Failed "${song.title}" - ${error.message}`);
      }

      setProgress(((i + 1) / spotifySongs.length) * 100);
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    setCompleted(true);
    setImporting(false);
    addLog(`\n✅ Import Complete!`);
    addLog(`   Success: ${success} songs`);
    addLog(`   Failed: ${errors} songs`);
  };

  return (
    <div className="min-h-screen bg-background my-15 lg:ml-80 lg:mx-4 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-4">Import from Spotify API</h1>
        <p className="text-secondary-text mb-8">
          Fetch real songs from Spotify and import them to your database!
        </p>

        {!user && (
          <p className="text-red-500 text-center mb-4 bg-red-500/20 p-4 rounded-lg">
            ⚠️ Please login to import songs
          </p>
        )}

        <div className="space-y-4 mb-6">
          {/* Step 1: Fetch from Spotify */}
          <button
            onClick={fetchFromSpotify}
            disabled={fetchingFromSpotify}
            className="w-full bg-green-600 text-white font-bold py-4 rounded-full hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all"
          >
            {fetchingFromSpotify ? "🎵 Fetching from Spotify..." : "1️⃣ Fetch Songs from Spotify API"}
          </button>

          {/* Step 2: Import to Firebase */}
          {spotifySongs.length > 0 && (
            <button
              onClick={handleImportToFirebase}
              disabled={importing || !user}
              className="w-full bg-primary text-white font-bold py-4 rounded-full hover:bg-primary/80 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all"
            >
              {importing
                ? `2️⃣ Importing... (${Math.round(progress)}%)`
                : `2️⃣ Import ${spotifySongs.length} Songs to Firebase`}
            </button>
          )}
        </div>

        {importing && (
          <div className="mb-6">
            <div className="w-full bg-background rounded-full h-6 overflow-hidden">
              <div
                className="bg-primary h-full transition-all duration-300 flex items-center justify-center text-white text-sm font-bold"
                style={{ width: `${progress}%` }}
              >
                {Math.round(progress)}%
              </div>
            </div>
            <div className="flex justify-between text-sm text-secondary-text mt-2">
              <span>✅ Success: {successCount}</span>
              <span>❌ Failed: {errorCount}</span>
            </div>
          </div>
        )}

        {completed && (
          <div className="bg-green-500/20 border border-green-500 text-green-500 px-6 py-4 rounded-lg mb-6">
            <h2 className="text-xl font-bold mb-2">🎉 Import Complete!</h2>
            <p>Successfully imported {successCount} real songs from Spotify!</p>
            <p className="text-sm mt-2">
              Go to home page to see all songs with real album covers and try searching!
            </p>
          </div>
        )}

        {/* Logs Console */}
        <div className="bg-black/50 rounded-lg p-4 max-h-96 overflow-y-auto">
          <h3 className="text-white font-semibold mb-2">Import Logs:</h3>
          <div className="font-mono text-xs space-y-1">
            {logs.length === 0 ? (
              <p className="text-secondary-text">
                No logs yet. Click "Fetch Songs from Spotify API" to start.
              </p>
            ) : (
              logs.map((log, index) => (
                <p
                  key={index}
                  className={
                    log.startsWith("✅")
                      ? "text-green-400"
                      : log.startsWith("❌")
                      ? "text-red-400"
                      : log.startsWith("🚀") || log.startsWith("🎵")
                      ? "text-blue-400"
                      : log.startsWith("👇")
                      ? "text-yellow-400"
                      : "text-white"
                  }
                >
                  {log}
                </p>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SpotifyImportPage() {
  return (
    <FrontendLayout>
      <SpotifyImportContent />
    </FrontendLayout>
  );
}