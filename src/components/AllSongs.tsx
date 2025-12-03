"use client";

import React, { useContext, useEffect, useState } from "react";
import { IoMdPlay } from "react-icons/io";
import { PlayerContext } from "@/layouts/FrontendLayout";
import Image from "next/image";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";
import { Song as TSong } from "@/types/song";

export default function AllSongs() {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error("PlayerContext must be used within a PlayerProvider");
  }

  const { setIsMusicPlaying, setQueue, setCurrentIndex, searchTerm } = context;
  const [songs, setSongs] = useState<TSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "songs"));
        const allSongs: TSong[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          allSongs.push({
            id: doc.id,
            title: data.title,
            artist: data.artist,
            cover_image_url: data.cover_image_url,
            audio_url: data.audio_url,
            user_id: data.user_id,
            created_at: data.created_at || new Date().toISOString(),
            // Optional Spotify fields
            spotify_id: data.spotify_id || "",
            album: data.album || "",
            duration_ms: data.duration_ms || 0,
          });
        });
        setSongs(allSongs);
      } catch (err: any) {
        console.error("FetchAllSongsError:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, []);

  // Filter songs based on search term
  const filteredSongs = songs.filter((song) => {
    if (!searchTerm || searchTerm.trim() === "") return true;
    
    const search = searchTerm.toLowerCase().trim();
    const titleMatch = song.title.toLowerCase().includes(search);
    const artistMatch = song.artist.toLowerCase().includes(search);
    
    return titleMatch || artistMatch;
  });

  // Debug logs
  console.log("🔍 Current search term:", searchTerm);
  console.log("📊 Total songs:", songs.length);
  console.log("✅ Filtered songs:", filteredSongs.length);

  const startPlayingSong = (songs: TSong[], index: number) => {
    setQueue(songs);
    setIsMusicPlaying(true);
    setCurrentIndex(index);
  };

  if (loading)
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 animate-pulse">
        {[...Array(15)].map((_, index) => (
          <div key={index}>
            <div className="w-full h-50 object-cover rounded-md bg-hover mb-2"></div>
            <div className="h-3 w-[80%] bg-hover rounded-md"></div>
          </div>
        ))}
      </div>
    );

  if (error)
    return <h1 className="text-center text-white text-2xl">{error}</h1>;

  if (filteredSongs.length === 0)
    return (
      <h1 className="text-center text-white text-xl mt-10">
        {searchTerm ? `No songs found for "${searchTerm}"` : "No songs available"}
      </h1>
    );

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
      {filteredSongs.map((song, index) => (
        <div
          onClick={() => startPlayingSong(filteredSongs, index)}
          key={song.id}
          className="bg-background p-3 cursor-pointer rounded-md hover:bg-hover relative group"
        >
          <button
            className="bg-primary w-12 h-12 rounded-full grid place-items-center absolute bottom-8 right-5 cursor-pointer
                 opacity-0 group-hover:opacity-100 group-hover:bottom-18
                  transition-all duration-300 ease-in-out"
          >
            <IoMdPlay size={22} />
          </button>
          <Image
            src={song.cover_image_url}
            alt="cover-image"
            width={500}
            height={500}
            className="w-full h-50 object-cover rounded-md"
          />
          <div className="mt-2">
            <p className="text-primary-text font-semibold">{song.title}</p>
            <p className="text-secondary-text text-sm">By {song.artist}</p>
          </div>
        </div>
      ))}
    </div>
  );
}