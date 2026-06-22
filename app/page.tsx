'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from './lib/supabase';
import { 
  Compass, 
  Calendar, 
  Wallet, 
  Search, 
  ArrowRight, 
  Lock, 
  Loader2,
  Globe
} from 'lucide-react';
function AnimatedCounter({ target, duration = 1100 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          let startTime: number | null = null;

          const step = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            setCount(Math.floor(progress * target));
            if (progress < 1) {
              window.requestAnimationFrame(step);
            } else {
              setCount(target);
            }
          };
          window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return <span ref={elementRef}>{count}</span>;
}

// --- Reusable Snappy Scroll Reveal Wrapper Component ---
function ScrollReveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-550 ease-[cubic-bezier(0.25,1,0.5,1)] ${
        isIntersecting ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      {children}
    </div>
  );
}

export default function NomichiLandingCoverPage() {
  const router = useRouter();
  
  // Auth States
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [loginRole, setLoginRole] = useState<'user' | 'admin'>('user');
  
  // Form handling
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    async function evaluateSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) setIsAuthenticated(true);
      } catch (err) {
        console.error('Session error:', err);
      } finally {
        setCheckingAuth(false);
      }
    }
    evaluateSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleProtectedNavigation = () => {
    if (isAuthenticated) {
      router.push('/listings');
    } else {
      setAuthMode('login');
      setShowLoginModal(true);
    }
  };

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setAuthLoading(true);

    try {
      if (loginRole === 'admin') {
       const { data, error } = await supabase
          .from('admins')
          .select('*')
          .eq('email', email)
          .eq('password', password);

        console.log("DATA:", data);
        console.log("ERROR:", error);
        if (error || !data) throw new Error("Invalid admin credentials.");
        
        setShowLoginModal(false);
        router.push('/admin/dashboard');
      } else {
        // Standard User Logic
        if (authMode === 'login') {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw error;
          setShowLoginModal(false);
          router.push('/listings');
        } else {
          const { error } = await supabase.auth.signUp({ 
            email, 
            password,
            options: { emailRedirectTo: window.location.origin + '/listings' }
          });
          if (error) throw error;
          alert('Registration complete! Please check your email inbox to confirm.');
          setAuthMode('login');
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failure occurred.');
    } finally {
      setAuthLoading(false);
    }
  };

  const carouselItems = [
    { city: "Kyoto, Japan", title: "Arashiyama Bamboo & Shrines", src: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80" },
    { city: "Denpasar, Bali", title: "Coastal Hideaways & Villas", src: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80" },
    { city: "Santorini, Greece", title: "Cycladic Caldera Expeditions", src: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=600&q=80" },
    { city: "Rishikesh, India", title: "White Water Adventure", src: "https://images.unsplash.com/photo-1596524430615-b46475ddff6e?auto=format&fit=crop&w=600&q=80" },
    { city: "Reykjavík, Iceland", title: "Northern Lights Aurora Cruise", src: "https://images.unsplash.com/photo-1529963183134-61a90db47eaf?auto=format&fit=crop&w=600&q=80" }
  ];

  const infiniteCarouselPool = [...carouselItems, ...carouselItems, ...carouselItems];

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-sans text-neutral-900 antialiased overflow-x-hidden">
      
      <style jsx global>{`
        @keyframes customFadeInUp {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes slowZoomBackground {
          0% { transform: scale(1.02); }
          50% { transform: scale(1.06); }
          100% { transform: scale(1.02); }
        }
        @keyframes endlessScrollTicker {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(-33.33%)); }
        }
        .animate-hero-content { animation: customFadeInUp 0.6s cubic-bezier(0.25, 1, 0.5, 1) forwards; }
        .animate-carousel-content { animation: customFadeInUp 0.7s cubic-bezier(0.25, 1, 0.5, 1) 0.1s forwards; }
        .animate-hero-zoom { animation: slowZoomBackground 20s ease-in-out infinite; }
        .animate-ticker-track { display: flex; width: max-content; animation: endlessScrollTicker 28s linear infinite; }
        .animate-ticker-track:hover { animation-play-state: paused; }
      `}</style>

      {/* HEADER HUD BAR */}
      <header className="w-full bg-white/80 backdrop-blur-md border-b border-neutral-100 px-6 lg:px-20 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push('/')}>
          <div className="flex flex-col gap-0.5 justify-center">
            <span className="w-5 h-1 bg-[#FF385C] rounded-sm"></span>
            <span className="w-5 h-1 bg-[#FF385C] rounded-sm"></span>
            <span className="w-5 h-1 bg-[#FF385C] rounded-sm"></span>
          </div>
          <span className="text-[#FF385C] font-black tracking-tighter text-2xl lowercase">nomichi</span>
        </div>

        <nav className="hidden md:flex items-center space-x-8 text-[13px] font-semibold text-neutral-600">
          <span className="text-neutral-900 border-b-2 border-neutral-900 pb-1 cursor-pointer">About</span>
          <span className="hover:text-neutral-900 transition cursor-pointer" onClick={handleProtectedNavigation}>Services</span>
          <span className="hover:text-neutral-900 transition cursor-pointer" onClick={handleProtectedNavigation}>Tour Packages</span>
          <span className="hover:text-neutral-900 transition cursor-pointer">Contact</span>
        </nav>

        <div className="flex items-center gap-4">
          <Globe className="w-4 h-4 text-neutral-500 hover:text-neutral-900 transition hidden sm:block" />
          {checkingAuth ? (
            <Loader2 className="w-4 h-4 animate-spin text-neutral-400" />
          ) : isAuthenticated ? (
            <button onClick={() => router.push('/listings')} className="bg-neutral-900 hover:bg-black text-white text-xs font-bold px-5 py-2.5 rounded-full transition-all flex items-center gap-2 shadow-sm">
              Enter Desk <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button onClick={() => { setAuthMode('login'); setShowLoginModal(true); }} className="bg-[#FF385C] hover:bg-[#E61E43] text-white text-xs font-bold px-6 py-2.5 rounded-full transition-all shadow-sm">
              Login
            </button>
          )}
        </div>
      </header>

      {/* HERO SECTION - (Same as your provided code) */}
      <section className="relative w-full min-h-[88vh] flex items-center justify-center px-6 lg:px-20 py-12 overflow-hidden bg-black">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1920&q=80" alt="Backdrop" className="w-full h-full object-cover opacity-60 animate-hero-zoom object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/40"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-9 text-white animate-hero-content">
          <div className="space-y-4">
            <span className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full inline-block">NOMICHI GLOBAL PORTALS</span>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] max-w-4xl mx-auto">Extraordinary culture & global landscapes</h1>
            <p className="text-sm sm:text-lg text-neutral-300 font-light max-w-xl mx-auto tracking-wide">Exploring curated international corridors alongside fully automated itinerary orchestration engines.</p>
          </div>

          <div className="bg-white rounded-2xl md:rounded-full p-3 shadow-2xl max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 border border-neutral-100 text-neutral-800 text-left transform transition-transform duration-200 hover:scale-[1.005]">
            <div className="flex items-center gap-3 px-4 py-2 border-r border-neutral-100 last:border-0 cursor-pointer hover:bg-neutral-50 rounded-xl md:rounded-none transition" onClick={handleProtectedNavigation}>
              <Compass className="w-4 h-4 text-[#FF385C]" />
              <div className="truncate"><p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Where to?</p><p className="text-xs font-semibold text-neutral-800 truncate">Search destinations</p></div>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 border-r border-neutral-100 last:border-0 cursor-pointer hover:bg-neutral-50 rounded-xl md:rounded-none transition" onClick={handleProtectedNavigation}>
              <Calendar className="w-4 h-4 text-[#FF385C]" />
              <div className="truncate"><p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">When?</p><p className="text-xs font-semibold text-neutral-800 truncate">Add calendar dates</p></div>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 border-r border-neutral-100 last:border-0 cursor-pointer hover:bg-neutral-50 rounded-xl md:rounded-none transition" onClick={handleProtectedNavigation}>
              <Wallet className="w-4 h-4 text-[#FF385C]" />
              <div className="truncate"><p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Budget Threshold</p><p className="text-xs font-semibold text-neutral-800 truncate">Set pricing matrix</p></div>
            </div>
            <button onClick={handleProtectedNavigation} className="bg-neutral-900 hover:bg-black text-white rounded-xl md:rounded-full py-3 px-6 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all group cursor-pointer">
              <Search className="w-4 h-4 stroke-[2.5]" /> Search Marketplace <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* SECURE AUTH MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-all duration-200">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-left shadow-2xl relative border border-neutral-100 transform scale-100 transition-all">
            <button onClick={() => { setShowLoginModal(false); setErrorMsg(''); }} className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 bg-neutral-50 hover:bg-neutral-100 p-1.5 rounded-full transition text-xs border-0 cursor-pointer outline-none">✕</button>

            <div className="text-center mb-6 space-y-1.5">
              <div className="w-10 h-10 bg-[#FF385C]/10 rounded-full flex items-center justify-center mx-auto text-[#FF385C]"><Lock className="w-4 h-4" /></div>
              <h3 className="text-lg font-black tracking-tight text-neutral-900">
                {authMode === 'login' ? 'Welcome to Nomichi' : 'Create Desk Account'}
              </h3>
            </div>
            <div className="flex gap-2 mb-6 p-1 bg-neutral-100 rounded-lg">
              <button onClick={() => setLoginRole('user')} className={`flex-1 text-[10px] font-black uppercase py-2 rounded-md transition ${loginRole === 'user' ? 'bg-white shadow-sm text-neutral-900' : 'text-neutral-400'}`}>Traveler</button>
              <button onClick={() => setLoginRole('admin')} className={`flex-1 text-[10px] font-black uppercase py-2 rounded-md transition ${loginRole === 'admin' ? 'bg-[#FF385C] shadow-sm text-white' : 'text-neutral-400'}`}>Admin</button>
            </div>

            {errorMsg && <div className="bg-red-50 text-red-600 text-[11px] p-3 rounded-lg font-medium mb-4 border border-red-100">⚠️ {errorMsg}</div>}

            <form onSubmit={handleAuthAction} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase text-neutral-400 tracking-wider mb-1">Email String</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" className="w-full text-xs p-3 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:ring-1 focus:ring-neutral-900 focus:outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-neutral-400 tracking-wider mb-1">Secret Password</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full text-xs p-3 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:ring-1 focus:ring-neutral-900 focus:outline-none" />
              </div>
              <button type="submit" disabled={authLoading} className="w-full bg-[#FF385C] hover:bg-[#E61E43] text-white font-bold text-xs py-3 rounded-lg tracking-widest uppercase transition disabled:opacity-40 shadow-sm mt-2 cursor-pointer">
                {authLoading ? 'Verifying Gateway...' : loginRole === 'admin' ? 'Verify Admin Access' : authMode === 'login' ? 'Verify Credentials' : 'Register Secure Profile'}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-neutral-100 text-center">
              <button onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setErrorMsg(''); }} className="text-xs text-neutral-500 hover:text-neutral-900 font-medium underline underline-offset-4 cursor-pointer">
                {authMode === 'login' ? "Don't possess an account? Sign up" : 'Already verified? Sign in here'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    
  );
}