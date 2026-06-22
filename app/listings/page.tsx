'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Globe, Star, LogOut, ShieldCheck, MessageCircle, X, Send } from 'lucide-react';
import { motion } from 'framer-motion';

type CategoryType = 'hotel' | 'flight' | 'romantic' | 'couplefriendly' | 'experience' | 'service' | 'hillstation';

interface Trip {
  id: string;
  category: CategoryType;
  title: string;
  location_or_route: string;
  price_per_unit: number;
  rating: number;
  description: string;
  image?: string;
  img?: string;
}

interface UserProfile {
  name: string;
  avatarUrl?: string;
  email: string;
}

export default function NomichiMarketplacePage() {
  const [activeTab, setActiveTab] = useState<CategoryType>('hotel');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false); 
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [input, setInput] = useState('');
  useEffect(() => {
    if (isChatOpen && messages.length === 0 && userProfile) {
      setMessages([{ role: 'assistant', content: `Hello ${userProfile.name}, I am your AI assistant. How can I help you?` }]);
    }
  }, [isChatOpen, userProfile]);

  useEffect(() => {
    async function getUserSession() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const meta = session.user.user_metadata;
        const profile = {
          name: meta?.full_name || meta?.name || session.user.email?.split('@')[0] || 'User',
          avatarUrl: meta?.avatar_url,
          email: session.user.email || ''
        };
        setUserProfile(profile);
        if (profile.email === 'your-admin-email@example.com') {
          setIsAdmin(true);
        }
      } else {
        setUserProfile({ name: 'Guest', email: '' });
      }
    }
    getUserSession();
  }, []);

  useEffect(() => {
    async function fetchCategoryData() {
      setLoadingItems(true);
      try {
        const res = await fetch(`http://localhost:5000/api/listings/${activeTab}`);
        const data = await res.json();
        setTrips(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setTrips([]);
      } finally {
        setLoadingItems(false);
      }
    }
    fetchCategoryData();
  }, [activeTab]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  const handleChat = async () => {
    if (!input.trim()) return;
    
    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');

    try {
      const response = await fetch('http://localhost:5000/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages })
      });
      
      const data = await response.json();
      if (data.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      }
    } catch (err) {
      console.error('Chat error:', err);
    }
  };

  const menuCategories: { id: CategoryType; icon: string; label: string }[] = [
    { id: 'hotel', icon: '🏠', label: 'Home Stays' },
    { id: 'flight', icon: '✈️', label: 'Flights' },
    { id: 'romantic', icon: '💖', label: 'Romantic Places' },
    { id: 'couplefriendly', icon: '👩‍❤️‍👨', label: 'Couple Friendly' },
    { id: 'experience', icon: '🎨', label: 'Experiences' },
    { id: 'service', icon: '🧳', label: 'Services' },
    { id: 'hillstation', icon: '🏔️', label: 'Hill Stations' },
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-[#222222]">
      <header className="bg-white border-b border-neutral-100 px-6 lg:px-20 py-4 flex justify-between items-center sticky top-0 z-50">
        <span className="text-[#FF385C] font-black text-2xl tracking-tighter lowercase">nomichi</span>
        <div className="hidden md:flex w-32 h-10 overflow-hidden rounded-lg">
          <video src="/nomichi-banner.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover" />
        </div>
        <div className="hidden md:flex items-center space-x-6">
          {isAdmin ? (
            <button onClick={() => window.location.href = '/admin/dashboard'} className="flex items-center gap-1.5 text-xs font-bold text-[#FF385C] hover:underline transition">
              <ShieldCheck className="w-4 h-4" /> Dashboard
            </button>
          ) : null}
          
          <Globe className="w-4 h-4 cursor-pointer text-neutral-600" />
          
          <div className="flex items-center gap-4 px-4 py-2 border border-neutral-200 rounded-full hover:shadow-md transition-all cursor-pointer bg-white">
            <div className="text-right">
              <p className="text-[13px] font-bold">{userProfile?.name || 'Guest'}</p>
              <p className="text-[10px] text-[#FF385C] font-bold">{userProfile?.name === 'Guest' ? 'Not Logged In' : 'Verified'}</p>
            </div>
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF385C] to-[#E61E43] flex items-center justify-center text-white font-bold">{userProfile?.name.charAt(0).toUpperCase() || 'G'}</div>
              <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${userProfile?.name === 'Guest' ? 'bg-neutral-400' : 'bg-green-500'}`}></div>
            </div>
            {userProfile?.name !== 'Guest' && (
              <button onClick={handleLogout} className="text-neutral-400 hover:text-[#FF385C]"><LogOut className="w-4 h-4" /></button>
            )}
          </div>
        </div>
      </header>
      <div className="bg-white border-b border-neutral-100 px-6 lg:px-20 py-3 sticky top-[73px] z-40">
        <div className="max-w-7xl mx-auto grid grid-cols-7 gap-2">
          {menuCategories.map((cat) => (
            <button key={cat.id} onClick={() => setActiveTab(cat.id)} className={`flex flex-col items-center pb-2 border-b-2 ${activeTab === cat.id ? 'border-neutral-900' : 'border-transparent'}`}>
              <span className="text-xl">{cat.icon}</span><span className="text-[12px] font-medium">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      <main className="px-6 lg:px-20 py-8">
        {loadingItems ? <div className="flex justify-center py-44"><Loader2 className="w-8 h-8 animate-spin text-[#FF385C]" /></div> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {trips.map((trip) => (
              <div key={trip.id} className="flex flex-col cursor-pointer" onClick={() => setSelectedTrip(trip)}>
                <div className="aspect-square bg-neutral-100 rounded-xl mb-3 overflow-hidden"><img src={trip.image || trip.img} alt={trip.title} className="w-full h-full object-cover" /></div>
                <div className="flex justify-between font-bold">{trip.location_or_route}<span className="flex items-center gap-1 font-normal"><Star className="w-3 h-3 fill-current" />{trip.rating}</span></div>
                <p className="text-neutral-500 text-[14px]">{trip.title}</p><p className="font-bold mt-1">₹{trip.price_per_unit} <span className="text-neutral-500 font-normal">per unit</span></p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Chat remains unchanged */}
      <div className="fixed bottom-6 right-6 z-[100]">
        {isChatOpen ? (
          <div className="w-80 h-96 bg-white border border-neutral-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="bg-[#FF385C] p-4 text-white flex justify-between items-center">
              <span className="font-bold">Nomichi Assistant</span>
              <X className="cursor-pointer" onClick={() => setIsChatOpen(false)} />
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${m.role === 'user' ? 'bg-[#FF385C] text-white rounded-tr-none' : 'bg-neutral-100 text-neutral-800 rounded-tl-none'}`}>
                    {m.content}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t flex items-center gap-2">
              <input className="flex-1 outline-none text-sm bg-transparent" value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleChat()} placeholder="Ask about trips..." />
              <button onClick={handleChat} className="p-2 bg-[#FF385C] text-white rounded-full hover:bg-red-600 transition">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="relative">
            <motion.div className="absolute -inset-2 rounded-full border-2 border-[#FF385C]" initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 1.3, opacity: 0 }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />
            <button onClick={() => setIsChatOpen(true)} className="relative bg-[#FF385C] p-4 rounded-full text-white shadow-lg hover:scale-105 transition"><MessageCircle /></button>
          </div>
        )}
      </div>
    </div>
  );
}