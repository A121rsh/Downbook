"use client";
import React, { useState } from 'react';
import Link from 'next/link'; 
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { ref, push, set } from 'firebase/database';

import { 
  Download, Link2, Video, Music, 
  FileVideo, Loader2, X, Menu, ChevronRight,
  Shield, Zap, Clock, Star
} from 'lucide-react';

export default function Home() {
  const { user, logOut } = useAuth();
  
  const [url, setUrl] = useState('');
  const [activeTab, setActiveTab] = useState('video');
  const [loading, setLoading] = useState(false);
  const [videoData, setVideoData] = useState(null);
  const [error, setError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleFetchInfo = async () => {
    if (!url) return;
    setLoading(true);
    setError('');
    setVideoData(null);

    try {
      // Backend Call
      const res = await fetch('http://localhost:8000/api/get-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url })
      });

      const data = await res.json();
      
      if (!res.ok) throw new Error(data.detail || 'Failed to fetch video');
      
      setVideoData(data);

      // --- REAL DATABASE SAVING LOGIC ---
      if (user) {
        try {
          const historyRef = ref(db, `users/${user.uid}/history`);
          const newHistoryItem = push(historyRef);
          
          await set(newHistoryItem, {
            title: data.title,
            thumbnail: data.thumbnail,
            platform: data.platform,
            url: data.webpage_url,
            createdAt: new Date().toISOString()
          });
          console.log("✅ Saved to Firebase Realtime DB!");
        } catch (dbError) {
          console.error("❌ Save failed:", dbError);
        }
      }

    } catch (err) {
      setError("Could not fetch video. Make sure the link is correct.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800">
      
      {/* --- Navbar --- */}
      <nav className="bg-white border-b border-gray-100 py-3 px-4 md:py-4 md:px-12 sticky top-0 z-50 shadow-sm">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 md:w-8 md:h-8 bg-blue-600 rotate-45 rounded-md flex items-center justify-center">
              <div className="w-2.5 h-2.5 md:w-3 md:h-3 bg-white -rotate-45"></div>
            </div>
            <span className="text-lg md:text-xl font-bold tracking-tight">Downbook</span>
          </div>

          {/* Desktop Menu (Hidden on Mobile) */}
          <div className="hidden md:flex items-center gap-6">
            <a href="#how-it-works" className="text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors">How it works</a>
            <a href="#features" className="text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors">Features</a>
            
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700">Hi, {user.email?.split('@')[0]}</span>
                <Link href="/history">
                  <button className="text-gray-600 hover:text-blue-600 font-bold text-sm px-3 py-2 transition-colors">
                    My History
                  </button>
                </Link>
                <button onClick={logOut} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2 rounded-full text-sm font-bold transition-all">
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/auth"><button className="text-gray-600 font-bold text-sm px-4 py-2 hover:text-blue-600 transition-colors">Login</button></Link>
                <Link href="/auth"><button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full text-sm font-bold shadow-lg shadow-blue-200 transition-all">Sign Up</button></Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button (Hamburger) */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-100 shadow-lg animate-fade-in-down z-50">
            <div className="flex flex-col p-4 space-y-3">
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="text-sm font-medium text-gray-600 hover:text-blue-600 py-2 border-b border-gray-50">How it works</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-sm font-medium text-gray-600 hover:text-blue-600 py-2 border-b border-gray-50">Features</a>
              
              {user ? (
                <>
                  <div className="text-sm font-medium text-gray-700 py-2">Hi, {user.email?.split('@')[0]}</div>
                  <Link href="/history" onClick={() => setMobileMenuOpen(false)} className="text-blue-600 font-bold text-sm py-2 block">
                    My History
                  </Link>
                  <button onClick={() => { logOut(); setMobileMenuOpen(false); }} className="bg-red-50 text-red-600 px-5 py-3 rounded-lg text-sm font-bold w-full mt-2">
                    Log Out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3 mt-2">
                  <Link href="/auth" onClick={() => setMobileMenuOpen(false)}>
                    <button className="text-gray-600 font-bold text-sm py-3 border border-gray-200 rounded-lg w-full">Login</button>
                  </Link>
                  <Link href="/auth" onClick={() => setMobileMenuOpen(false)}>
                    <button className="bg-blue-600 text-white px-5 py-3 rounded-lg text-sm font-bold w-full">Sign Up</button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* --- Hero Section --- */}
      <main className="flex-grow bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-5xl mx-auto px-4 pt-12 md:pt-20 pb-16 md:pb-32 text-center">
          
          <div className="mb-6 md:mb-8">
            <span className="inline-block bg-blue-100 text-blue-600 text-xs md:text-sm font-bold px-4 py-2 rounded-full mb-4">
              ⚡ Fast, Free & Secure
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold text-gray-900 mb-4 md:mb-6 leading-tight px-2">
            Save Your Favorite <br />
            <span className="text-blue-600">Social Moments.</span>
          </h1>
          <p className="text-gray-500 text-base md:text-lg mb-8 md:mb-10 max-w-2xl mx-auto px-4">
            Download videos from Facebook, Instagram, and YouTube in HD quality. No registration required for basic downloads.
          </p>

          {/* Input Box Card */}
          <div className="bg-white p-3 md:p-2 rounded-2xl shadow-xl border border-gray-100 max-w-2xl mx-auto relative z-10 mb-6 md:mb-0">
            {/* Tabs */}
            <div className="flex justify-center gap-2 md:gap-4 mb-4 md:mb-0 md:absolute md:-top-12 md:left-0 md:right-0">
              <button 
                onClick={() => setActiveTab('video')} 
                className={`flex items-center gap-1.5 md:gap-2 px-4 md:px-6 py-2 rounded-full text-xs md:text-sm font-bold transition-all ${activeTab === 'video' ? 'bg-blue-600 text-white md:bg-white md:text-blue-600 shadow-md' : 'bg-gray-100 text-gray-500'}`}
              >
                <Video size={14} className="md:w-4 md:h-4" /> Video
              </button>
              <button 
                onClick={() => setActiveTab('audio')} 
                className={`flex items-center gap-1.5 md:gap-2 px-4 md:px-6 py-2 rounded-full text-xs md:text-sm font-bold transition-all ${activeTab === 'audio' ? 'bg-blue-600 text-white md:bg-white md:text-blue-600 shadow-md' : 'bg-gray-100 text-gray-500'}`}
              >
                <Music size={14} className="md:w-4 md:h-4" /> Audio
              </button>
            </div>

            <div className="flex flex-col gap-2 md:gap-2 md:flex-row md:p-2">
              <div className="flex-grow flex items-center bg-gray-50 rounded-xl px-3 md:px-4 py-3 border border-transparent focus-within:border-blue-300 focus-within:bg-white transition-all">
                <Link2 size={18} className="text-gray-400 mr-2 md:mr-3 flex-shrink-0" />
                <input 
                  type="text" 
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste video URL here..." 
                  className="bg-transparent w-full outline-none text-sm md:text-base text-gray-700 placeholder-gray-400 font-medium"
                />
              </div>
              <button 
                onClick={handleFetchInfo}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 md:px-8 py-3 rounded-xl font-bold text-base md:text-lg shadow-lg shadow-blue-200 flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
                {loading ? 'Processing' : 'Download'}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 text-red-600 font-medium bg-red-50 inline-block px-4 py-2.5 rounded-lg text-sm border border-red-100">
              {error}
            </div>
          )}

          {/* --- Result Card (UPDATED WITH AUDIO LINK) --- */}
          {videoData && (
            <div className="mt-8 md:mt-10 bg-white rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden max-w-3xl mx-auto border border-gray-100 flex flex-col md:flex-row animate-fade-in">
                {/* Thumbnail */}
                <div className="md:w-2/5 bg-gray-900 relative group aspect-video md:aspect-auto">
                  <img src={videoData.thumbnail} alt="Thumbnail" className="w-full h-full object-cover opacity-90" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white border-2 border-white/50">
                      <Video size={24} fill="currentColor" />
                    </div>
                  </div>
                </div>
                
                {/* Info */}
                <div className="p-5 md:p-8 text-left md:w-3/5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded uppercase">{videoData.platform}</span>
                    <span className="text-gray-400 text-xs font-medium">{videoData.duration}</span>
                  </div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-5 md:mb-6 line-clamp-2">{videoData.title}</h3>
                  
                  <div className="space-y-3">
                    {/* VIDEO BUTTON */}
                    <a href={videoData.download_url} target="_blank" rel="noopener noreferrer" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-blue-200 flex items-center justify-center gap-2 transition-all cursor-pointer no-underline text-sm md:text-base">
                      <Download size={18} /> Download HD Video
                    </a>

                    {/* AUDIO BUTTON (UPDATED TO LINK) */}
                    <a href={videoData.audio_url} target="_blank" rel="noopener noreferrer" className="w-full bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer no-underline text-sm md:text-base hover:bg-gray-50">
                      <Music size={18} /> Download Audio Only
                    </a>
                  </div>
                </div>
            </div>
          )}
        </div>

        {/* --- Features Section --- */}
        <div id="features" className="bg-gradient-to-b from-white to-gray-50 py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12 md:mb-16">
              <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4">Why Choose Downbook?</h2>
              <p className="text-gray-500 text-sm md:text-base max-w-2xl mx-auto px-4">
                Fast, secure, and hassle-free video downloading experience
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {[
                { icon: <Zap size={24}/>, color: "green", title: "Lightning Fast", desc: "Download videos in seconds" },
                { icon: <Shield size={24}/>, color: "blue", title: "100% Secure", desc: "No data stored on our servers" },
                { icon: <Star size={24}/>, color: "purple", title: "HD Quality", desc: "Best available quality" },
                { icon: <Clock size={24}/>, color: "orange", title: "24/7 Service", desc: "99.9% uptime guarantee" }
              ].map((item, index) => (
                <div key={index} className="bg-white p-6 rounded-2xl text-center hover:shadow-xl transition-all border border-gray-100">
                  <div className={`w-12 h-12 bg-${item.color}-100 text-${item.color}-600 rounded-xl flex items-center justify-center mx-auto mb-4`}>
                    {item.icon}
                  </div>
                  <h3 className="text-base md:text-lg font-bold mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-xs md:text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* --- How It Works --- */}
        <div id="how-it-works" className="bg-white py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 md:mb-4">How It Works</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mt-12">
               <div className="bg-gray-50 p-6 rounded-2xl text-center border border-gray-100">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold">1</div>
                  <h3 className="font-bold mb-2">Copy Link</h3>
                  <p className="text-sm text-gray-500">Copy video URL from the app</p>
               </div>
               <div className="bg-gray-50 p-6 rounded-2xl text-center border border-gray-100">
                  <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold">2</div>
                  <h3 className="font-bold mb-2">Paste Here</h3>
                  <p className="text-sm text-gray-500">Paste in the box above</p>
               </div>
               <div className="bg-gray-50 p-6 rounded-2xl text-center border border-gray-100">
                  <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold">3</div>
                  <h3 className="font-bold mb-2">Download</h3>
                  <p className="text-sm text-gray-500">Save HD video to device</p>
               </div>
            </div>
          </div>
        </div>
      </main>

      {/* --- Footer --- */}
      <footer className="bg-gray-900 text-gray-300 py-10">
        <div className="max-w-6xl mx-auto px-4 text-center">
           <p className="text-sm">&copy; 2024 Downbook. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}