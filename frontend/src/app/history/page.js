"use client";
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { ref, onValue } from 'firebase/database';
import Link from 'next/link';
import { ArrowLeft, Clock, Video, Download, ExternalLink } from 'lucide-react';

export default function HistoryPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const historyRef = ref(db, `users/${user.uid}/history`);
      onValue(historyRef, (snapshot) => {
        const data = snapshot.val();
        const loadedHistory = [];
        for (const key in data) {
          loadedHistory.push({ id: key, ...data[key] });
        }
        setHistory(loadedHistory.reverse());
        setLoading(false);
      });
    } else {
        setLoading(false);
    }
  }, [user]);

  if (!user && !loading) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
              <h2 className="text-xl font-bold text-gray-700">Please Login to view History</h2>
              <Link href="/auth" className="mt-4 text-blue-600 hover:underline">Go to Login</Link>
          </div>
      )
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-10">
      
      {/* Responsive Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 px-4 md:px-6 py-4 flex items-center gap-3 shadow-sm">
        <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-all">
            <ArrowLeft size={20} className="text-gray-600"/>
        </Link>
        <h1 className="text-lg md:text-xl font-bold text-gray-800 flex items-center gap-2">
            <Clock size={20} className="text-blue-600"/> My History
        </h1>
      </div>

      <div className="max-w-6xl mx-auto p-4 md:p-6">
        {loading ? (
            <div className="text-center py-20 text-gray-500">Loading...</div>
        ) : history.length === 0 ? (
            <div className="text-center py-20 px-4">
                <div className="bg-blue-100 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600">
                    <Video size={32} />
                </div>
                <h3 className="text-lg md:text-xl font-bold text-gray-800">No downloads yet</h3>
                <Link href="/"><button className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-bold">Start Downloading</button></Link>
            </div>
        ) : (
            // --- Responsive Grid Here ---
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {history.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group">
                        <div className="relative h-40 md:h-48 bg-gray-900 overflow-hidden">
                            <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover opacity-90" />
                            <div className="absolute top-2 right-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded backdrop-blur-sm uppercase font-bold">
                                {item.platform}
                            </div>
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold text-gray-800 line-clamp-2 mb-2 text-sm leading-relaxed h-10">
                                {item.title}
                            </h3>
                            <div className="text-xs text-gray-400 mb-4">{new Date(item.createdAt).toLocaleDateString()}</div>
                            <div className="flex gap-2">
                                <Link href={item.url} target="_blank" className="flex-1">
                                    <button className="w-full border border-gray-200 text-gray-600 py-2 rounded-lg text-xs md:text-sm font-bold flex items-center justify-center gap-1">
                                        <ExternalLink size={14}/> View
                                    </button>
                                </Link>
                                <Link href="/" className="flex-1">
                                    <button className="w-full bg-blue-50 text-blue-600 py-2 rounded-lg text-xs md:text-sm font-bold flex items-center justify-center gap-1">
                                        <Download size={14}/> Save
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}