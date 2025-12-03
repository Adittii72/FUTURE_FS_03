"use client";

import React from "react";
import { FaTrash } from "react-icons/fa6";
import { db, storage } from "../../firebase/config";
import { ref, deleteObject } from "firebase/storage";
import { doc, deleteDoc } from "firebase/firestore";

type DeleteButtonProp = {
  songId: string;
  imagePath: string;
  audioPath: string;
  onDelete?: () => void; // optional callback to refresh list
};

export default function DeleteButton({
  songId,
  audioPath,
  imagePath,
  onDelete,
}: DeleteButtonProp) {
  const deleteSong = async () => {
    try {
      // Delete image from Firebase Storage
      if (imagePath) {
        const imageRef = ref(storage, imagePath);
        await deleteObject(imageRef);
      }

      // Delete audio from Firebase Storage
      if (audioPath) {
        const audioRef = ref(storage, audioPath);
        await deleteObject(audioRef);
      }

      // Delete song document from Firestore
      await deleteDoc(doc(db, "songs", songId));

      // Optional callback to refresh songs list
      if (onDelete) onDelete();
    } catch (err: any) {
      console.error("DeleteSongError:", err.message || err);
    }
  };

  return (
    <button
      onClick={deleteSong}
      className="text-secondary-text absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer hidden group-hover:block z-100"
    >
      <FaTrash />
    </button>
  );
}
