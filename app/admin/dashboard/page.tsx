'use client';

import { useState, useEffect } from 'react';
import { Loader2, Trash2 } from 'lucide-react';

// Interfaces remain the same for consistency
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

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<CategoryType>('hotel');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  const menuCategories: { id: CategoryType; icon: string; label: string }[] = [
    { id: 'hotel', icon: '🏠', label: 'Home Stays' },
    { id: 'flight', icon: '✈️', label: 'Flights' },
    { id: 'romantic', icon: '💖', label: 'Romantic Places' },
    { id: 'couplefriendly', icon: '👩‍❤️‍👨', label: 'Couple Friendly' },
    { id: 'experience', icon: '🎨', label: 'Experiences' },
    { id: 'service', icon: '🧳', label: 'Services' },
    { id: 'hillstation', icon: '🏔️', label: 'Hill Stations' },
  ];

  useEffect(() => {
    async function fetchListings() {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:5000/api/listings/${activeTab}`);
        const data = await res.json();
        setTrips(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchListings();
  }, [activeTab]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    setTrips(prevTrips =>
      prevTrips.filter(trip => trip.id !== id)
    );
  };

  return (
    <div className="min-h-screen bg-white font-sans text-[#222222]">
      {/* Header aligned to main site */}
      <header className="px-6 lg:px-20 py-4 flex justify-between items-center sticky top-0 bg-white z-50">
        <span className="text-[#FF385C] font-black text-2xl lowercase">nomichi admin</span>
      </header>

      {/* Category Tabs */}
      <div className="px-6 lg:px-20 py-3 border-b border-neutral-100 sticky top-[60px] bg-white z-40">
        <div className="max-w-7xl mx-auto grid grid-cols-7 gap-2">
          {menuCategories.map((cat) => (
            <button key={cat.id} onClick={() => setActiveTab(cat.id)} className={`flex flex-col items-center pb-2 border-b-2 ${activeTab === cat.id ? 'border-neutral-900' : 'border-transparent'}`}>
              <span className="text-xl">{cat.icon}</span><span className="text-[12px] font-medium">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      <main className="px-6 lg:px-20 py-8">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-[#FF385C]" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {trips.map((trip) => (
              <div key={trip.id} className="flex flex-col">
                {/* Image container without borders */}
                <div className="aspect-square bg-neutral-100 rounded-xl mb-3 overflow-hidden">
                  <img src={trip.image || trip.img} alt={trip.title} className="w-full h-full object-cover" />
                </div>
                {/* Text details matching marketplace */}
                <div className="flex justify-between font-bold">
                    {trip.location_or_route}
                </div>
                <p className="text-neutral-500 text-[14px] truncate">{trip.title}</p>
                
                {/* Delete button styled to blend in */}
                <button 
                  onClick={() => handleDelete(trip.id)}
                  className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-red-500 hover:text-red-700 transition"
                >
                  <Trash2 className="w-3 h-3" /> Remove Listing
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}