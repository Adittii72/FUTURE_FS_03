"use client";

import React, { useState, useEffect } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
// Corrected to relative paths (assuming standard project structure)
import { db, storage } from "../../../firebase/config"; 
import useUserSession from "../../../custom-hooks/useUserSession"; 
import FrontendLayout from "../../layouts/FrontendLayout"; 

function UploadContent() {
    // NOTE: This component is a simplified version focusing on audio file uploads, 
    // without requiring a separate cover image file, for testing purposes.
    
    const { user } = useUserSession();
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
    const [artist, setArtist] = useState("");
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    
    // State to handle the user session readiness
    const [isUserReady, setIsUserReady] = useState(false);

    // 1. Check user readiness after initial hook run
    useEffect(() => {
        // User is loaded when it is explicitly defined (either null or an object)
        if (user !== undefined) {
            setIsUserReady(true);
        }
    }, [user]);

    const handleFileChange = (e) => {
        setSuccess("");
        setError("");
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        setError("");
        setSuccess("");

        // Validation using custom UI messages
        if (!isUserReady || !user) {
            setError("You must be logged in to upload a song.");
            return;
        }
        if (!file || !title.trim() || !artist.trim()) {
            setError("Please fill in the title, artist, and select an audio file.");
            return;
        }

        try {
            setUploading(true);
            setProgress(0);

            // Create a unique file path for storage
            const fileExtension = file.name.split('.').pop();
            const fileName = `${user.uid}-${Date.now()}.${fileExtension}`;
            
            // --- CHANGE FILE STORAGE LOCATION HERE ---
            // Current path: "songs/..." (Maps to the storage root)
            const storageRef = ref(storage, `songs/${fileName}`);
            // --- END CHANGE FILE STORAGE LOCATION ---
            
            // Start the upload task
            const uploadTask = uploadBytesResumable(storageRef, file);

            // Monitor progress and handle state changes
            uploadTask.on(
                "state_changed",
                (snapshot) => {
                    const prog = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    setProgress(prog);
                },
                (err) => {
                    // Handle unsuccessful uploads
                    console.error("Upload failed:", err);
                    setError(`❌ Upload failed: ${err.message}. Please try again.`);
                    setUploading(false);
                    setProgress(0);
                },
                async () => {
                    // Handle successful upload
                    try {
                        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

                        // Save metadata to Firestore using serverTimestamp()
                        // Collection path: "songs"
                        await addDoc(collection(db, "songs"), {
                            title: title.trim(),
                            artist: artist.trim(),
                            audio_url: downloadURL,
                            // Note: Using a placeholder cover image.
                            cover_image_url: 'https://placehold.co/500x500/1DB954/ffffff?text=UPLOADER+SONG', 
                            user_id: user.uid,
                            created_at: serverTimestamp(), 
                            // Add or modify other metadata fields here
                        });

                        setSuccess("✅ Song uploaded and saved successfully! Resetting form...");
                        
                        // Reset form
                        setUploading(false);
                        setProgress(0);
                        setTitle("");
                        setArtist("");
                        setFile(null);
                        
                    } catch (err) {
                        console.error("Firestore save failed:", err);
                        setError("❌ Upload succeeded, but failed to save song metadata.");
                        setUploading(false);
                    }
                }
            );
        } catch (err) {
            console.error("General Upload Error:", err);
            setError("A general error occurred during the upload process.");
            setUploading(false);
        }
    };

    return (
        <FrontendLayout>
            <div className="min-h-screen bg-background p-6 lg:ml-80 lg:mx-4 text-white">
                <div className="max-w-md mx-auto bg-hover p-6 rounded-xl shadow-2xl">
                    <h1 className="text-3xl font-bold mb-8 text-primary">Upload Your Own Song</h1>

                    {!isUserReady && (
                        <div className="bg-gray-700/50 p-4 rounded-lg text-sm text-center mb-4">
                            Loading user session...
                        </div>
                    )}

                    {isUserReady && !user && (
                        <div className="bg-red-500/20 border border-red-500 text-red-400 p-4 rounded-lg mb-4">
                            ⚠️ Please sign in to upload music.
                        </div>
                    )}

                    {/* Form Fields */}
                    <div className="space-y-4">
                        <input
                            type="text"
                            placeholder="Song Title"
                            className="w-full p-3 rounded-lg bg-gray-800 text-white outline-none focus:ring-2 focus:ring-primary transition"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            disabled={uploading}
                        />
                        <input
                            type="text"
                            placeholder="Artist Name"
                            className="w-full p-3 rounded-lg bg-gray-800 text-white outline-none focus:ring-2 focus:ring-primary transition"
                            value={artist}
                            onChange={e => setArtist(e.target.value)}
                            disabled={uploading}
                        />
                        <input
                            type="file"
                            accept="audio/*"
                            onChange={handleFileChange}
                            className="w-full text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90 transition duration-300"
                            disabled={uploading}
                        />
                        {/* Selected File Name Display */}
                        {file && (
                             <p className="text-sm text-secondary-text truncate mt-2">Selected file: <span className="font-mono text-primary">{file.name}</span></p>
                        )}


                        {/* Progress Bar and Status */}
                        {uploading && (
                            <div className="mt-4">
                                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                                    <div
                                        className="bg-primary h-3 transition-all duration-500 ease-out"
                                        style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                                <p className="text-sm text-center mt-2 font-medium">{Math.round(progress)}% uploaded</p>
                            </div>
                        )}

                        {error && (
                            <div className="bg-red-500/20 border border-red-500 text-red-400 p-3 rounded-lg font-medium shadow-md">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-500/20 border border-green-500 text-green-400 p-3 rounded-lg font-medium shadow-md">
                                {success}
                            </div>
                        )}
                        
                        {/* Upload Button */}
                        <button
                            onClick={handleUpload}
                            disabled={uploading || !user || !file || !title || !artist}
                            className="w-full bg-primary text-white py-3 font-bold rounded-full mt-6 shadow-lg hover:bg-primary/90 disabled:bg-gray-700 disabled:cursor-not-allowed transition-all duration-300"
                        >
                            {uploading ? "Uploading..." : "Start Upload"}
                        </button>
                    </div>
                </div>
            </div>
        </FrontendLayout>
    );
}

export default UploadContent;