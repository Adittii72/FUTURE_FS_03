import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { GoSearch, GoDownload } from "react-icons/go";
import { MdHomeFilled } from "react-icons/md";
import useUserSession from "../../custom-hooks/useUserSession";
import { useRouter } from "next/navigation";
import LogoutUser from "../../lib/auth/LogoutUser";

type NavbarProps = {
  onSearch: (searchTerm: string) => void;
  onDownload?: () => void; // Optional download callback
};

export default function Navbar({ onSearch, onDownload }: NavbarProps) {
  const router = useRouter();
  const { user, loading } = useUserSession();
  const [searchInput, setSearchInput] = useState("");

  const handleLogout = async () => {
    const result = await LogoutUser();
    // Redirect to login page upon successful logout
    if (!result?.error) router.push("/login");
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    onSearch(value); // Send search term to parent
  };

  // 1. Removed 'if (loading) return null;' to prevent the entire navbar from disappearing.
  // 2. We now render the Navbar, and handle the loading state only within the user/auth section.

  return (
    <nav className="h-15 border-b-2 flex justify-between items-center px-6 fixed top-0 left-0 w-full bg-black z-50">
      {/* LEFT SIDE */}
      <div className="flex items-center gap-6">
        <Image
          width={800}
          height={800}
          src="/images/logo.png"
          alt="logo"
          className="w-9 h-9"
        />

        <Link
          href="/"
          className="bg-background w-11 h-11 grid place-items-center text-white text-3xl rounded-full"
        >
          <MdHomeFilled />
        </Link>

        <div className="bg-background hidden lg:flex items-center h-11 w-90 px-3 gap-3 text-primary-text rounded-full">
          <GoSearch size={25} />
          <input
            type="text"
            placeholder={user ? "What do you want to play?" : "Login to search"}
            className="h-full w-full outline-none placeholder:text-secondary-text bg-transparent text-white"
            disabled={!user}
            value={searchInput}
            onChange={handleSearchChange}
          />
        </div>

        {/* Download Button (if logged in) */}
        {user && onDownload && (
          <button
            onClick={onDownload}
            className="flex items-center gap-1 bg-primary px-3 py-2 rounded-full text-white hover:bg-primary/90 transition"
            title="Download Current Song"
          >
            <GoDownload />
            <span className="hidden lg:inline">Download</span>
          </button>
        )}
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-8">
        <div className="lg:flex hidden gap-2 text-secondary-text font-bold border-r-2 border-secondary-text pr-6">
          <a href="#" className="hover:text-primary-text">Premium</a>
          <a href="#" className="hover:text-primary-text">Support</a>
          <a href="#" className="hover:text-primary-text">Download</a>
        </div>

        <div>
          {/* Conditional rendering based on loading and user state */}
          {loading ? (
            // Render a placeholder button during loading to prevent layout shift
            <div className="h-11 px-8 bg-gray-700 rounded-full animate-pulse min-w-[100px]" />
          ) : user ? (
            // User is logged in, show Logout
            <button
              onClick={handleLogout}
              className="cursor-pointer h-11 px-8 bg-white text-gray-950 rounded-full font-bold hover:bg-secondary-text hover:scale-105 transition-transform duration-200"
            >
              Logout
            </button>
          ) : (
            // User is not logged in, show Log in
            <Link
              href="/login"
              className="h-11 px-8 bg-white text-gray-950 rounded-full font-bold hover:bg-secondary-text hover:scale-105 transition-transform duration-200 grid place-items-center"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}