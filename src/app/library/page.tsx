"use client";

import React, { useEffect, useState } from "react";
import FrontendLayout from "@/layouts/FrontendLayout";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../../firebase/config";
import useUserSession from "../../../custom-hooks/useUserSession";

export default function LibraryPage() {
  const { user } = useUserSession();
  const [songs, setSongs] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchSongs = async () => {
      const querySnapshot = await getDocs(collection(db, "songs"));
      const allSongs: any[] = [];
      querySnapshot.forEach((doc) => {
        allSongs.push({ id: doc.id, ...doc.data() });
      });
      setSongs(allSongs);
    };

    fetchSongs();
  }, [user]);

  if (!user) return (
    <FrontendLayout>
      <div className="min-h-screen p-6 lg:ml-80">
        <p className="text-white">Login to view your library.</p>
      </div>
    </FrontendLayout>
  );

  return (
    <FrontendLayout>
      <div className="min-h-screen p-6 lg:ml-80">
        <h1 className="text-3xl font-bold text-white mb-6">Your Library</h1>
        {songs.length === 0 ? (
          <p className="text-secondary-text">No songs uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {songs.map((song) => (
              <div key={song.id} className="bg-hover p-4 rounded-md">
                <img
                  src={song.cover_image_url}
                  alt={song.title}
                  className="w-full h-40 object-cover rounded-md mb-2"
                />
                <h3 className="text-white font-semibold">{song.title}</h3>
                <p className="text-secondary-text">{song.artist}</p>
                {song.audio_url && (
                  <audio controls className="w-full mt-2">
                    <source src={song.audio_url} type="audio/mpeg" />
                    Your browser does not support the audio element.
                  </audio>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </FrontendLayout>
  );
}
