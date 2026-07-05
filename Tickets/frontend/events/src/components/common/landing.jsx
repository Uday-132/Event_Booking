import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, Shield, Star, Settings, MapPin, Clock,
  Users, Award, Zap, LogOut, ChevronRight, Sparkles,
  TrendingUp, Globe, ArrowRight, Play
} from 'lucide-react';

/* ─── tiny hook for mouse-tilt on hero cards ──────────────── */
const useTilt = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 10}deg) scale(1.04)`;
    };
    const onLeave = () => { el.style.transform = ''; };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave); };
  }, []);
  return ref;
};

const getCookie = (name) => {
  const v = `; ${document.cookie}`;
  const p = v.split(`; ${name}=`);
  if (p.length === 2) return p.pop().split(';').shift();
  return null;
};

const FEATURES = [
  { icon: Zap,      label: 'Instant Booking',       desc: 'Lightning-fast ticket booking in seconds — no queues, no hassle.', color: 'from-blue-500 to-cyan-500',    glow: 'rgba(6,182,212,0.35)' },
  { icon: Shield,   label: 'Secure Payments',        desc: 'Military-grade encryption and real-time fraud protection.', color: 'from-green-500 to-emerald-500', glow: 'rgba(16,185,129,0.35)' },
  { icon: Star,     label: 'Smart Recommendations',  desc: 'AI-powered suggestions tuned to your taste and history.', color: 'from-purple-500 to-violet-600', glow: 'rgba(139,92,246,0.35)' },
  { icon: Users,    label: 'Community',              desc: 'Connect with like-minded people through shared experiences.', color: 'from-orange-500 to-amber-500',  glow: 'rgba(245,158,11,0.35)' },
  { icon: Settings, label: 'Event Management',       desc: 'Full-featured tools to create and manage your own events.', color: 'from-pink-500 to-rose-600',    glow: 'rgba(236,72,153,0.35)' },
  { icon: Award,    label: 'Premium Experience',     desc: 'Early access, VIP support and exclusive member perks.', color: 'from-indigo-500 to-blue-600',   glow: 'rgba(99,102,241,0.35)' },
];

const STATS = [
  { value: '50K+',  label: 'Happy Customers', icon: Users,      color: 'from-blue-400 to-indigo-500' },
  { value: '1000+', label: 'Events Monthly',  icon: TrendingUp, color: 'from-purple-400 to-pink-500' },
  { value: '98%',   label: 'Satisfaction',    icon: Star,       color: 'from-pink-400 to-rose-500'   },
  { value: '120+',  label: 'Cities Covered',  icon: Globe,      color: 'from-cyan-400 to-blue-500'   },
];

const FEATURED = [
  { title: 'Tech Innovation Summit 2025', date: 'March 15 • 9 AM', location: 'San Francisco, CA', cat: 'Technology', price: '$299', gradient: 'from-blue-600 via-indigo-700 to-violet-800', badge: 'bg-blue-500/30 text-blue-200 border-blue-400/40' },
  { title: 'Summer Music Festival',       date: 'June 20 • 6 PM',  location: 'Austin, TX',         cat: 'Music',      price: '$75',  gradient: 'from-emerald-600 via-teal-700 to-cyan-800',  badge: 'bg-emerald-500/30 text-emerald-200 border-emerald-400/40' },
  { title: 'Creative Arts Workshop',      date: 'May 10 • 2 PM',   location: 'New York, NY',        cat: 'Arts',       price: '$45',  gradient: 'from-violet-600 via-purple-700 to-fuchsia-800', badge: 'bg-purple-500/30 text-purple-200 border-purple-400/40' },
];

const Landing = () => {
  const navigate = useNavigate();
  const heroRef  = useTilt();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onMove = (e) => setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    const token = getCookie('token');
    const userData = getCookie('user');
    if (token && userData) {
      setIsAuthenticated(true);
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  const handleLogout = () => {
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    setIsAuthenticated(false);
    setUser(null);
  };

  /* Parallax orb offsets */
  const ox = (mousePos.x - 0.5) * 40;
  const oy = (mousePos.y - 0.5) * 40;

  return (
    <div className="min-h-screen w-full relative overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Background layer ───────────────────────────────── */}
      <div className="fixed inset-0 -z-10"
        style={{ background: 'linear-gradient(145deg,#050816 0%,#0d0b2e 50%,#0a1628 100%)' }} />

      {/* Reactive orbs */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div style={{ transform: `translate(${ox * 0.6}px,${oy * 0.6}px)`, transition: 'transform 0.8s ease-out',
          position:'absolute', top:'-15%', right:'-12%', width:'560px', height:'560px',
          borderRadius:'50%', background:'radial-gradient(circle, rgba(99,102,241,0.28) 0%, transparent 70%)',
          filter:'blur(90px)', animation:'pulse-slow 8s ease-in-out infinite' }} />
        <div style={{ transform: `translate(${-ox * 0.5}px,${-oy * 0.5}px)`, transition: 'transform 1s ease-out',
          position:'absolute', bottom:'-15%', left:'-12%', width:'520px', height:'520px',
          borderRadius:'50%', background:'radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)',
          filter:'blur(90px)', animation:'pulse-slow 10s ease-in-out infinite 2s' }} />
        <div style={{ transform: `translate(${ox * 0.3}px,${oy * 0.3}px)`, transition: 'transform 1.2s ease-out',
          position:'absolute', top:'40%', left:'50%', width:'360px', height:'360px',
          borderRadius:'50%', background:'radial-gradient(circle, rgba(236,72,153,0.18) 0%, transparent 70%)',
          filter:'blur(80px)', animation:'pulse-slow 12s ease-in-out infinite 4s' }} />
        {/* Star particles */}
        {[...Array(20)].map((_, i) => (
          <div key={i} style={{
            position:'absolute', width: i%3===0?'2px':'1.5px', height: i%3===0?'2px':'1.5px',
            borderRadius:'50%', background:'rgba(255,255,255,0.6)',
            top:`${(i*17+13)%100}%`, left:`${(i*23+7)%100}%`,
            animation:`pulse-slow ${4 + (i%5)*1.5}s ease-in-out infinite ${i*0.3}s`
          }} />
        ))}
      </div>

      {/* ── Navbar ─────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-400"
        style={{ background: scrolled ? 'rgba(5,8,22,0.85)' : 'rgba(5,8,22,0.30)',
          backdropFilter:'blur(28px) saturate(180%)', WebkitBackdropFilter:'blur(28px) saturate(180%)',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.14)' : '1px solid rgba(255,255,255,0.07)',
          boxShadow: scrolled ? '0 8px 40px rgba(0,0,0,0.50)' : 'none' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <div style={{ width:36, height:36, background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
                borderRadius:'10px', display:'flex', alignItems:'center', justifyContent:'center',
                boxShadow:'0 0 20px rgba(99,102,241,0.50)' }}>
                <Calendar className="h-5 w-5 text-white" />
              </div>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.25rem',
                background:'linear-gradient(135deg,#a5b4fc,#c084fc,#f472b6)',
                WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                EventHub
              </span>
            </div>

            {/* Nav links */}
            <div className="hidden md:flex items-center gap-1">
              {['Home','Browse Events','About','Contact'].map(l => (
                <button key={l} onClick={l === 'Browse Events' ? () => navigate('/dashboard') : undefined}
                  className="px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200"
                  style={{ color:'rgba(255,255,255,0.75)' }}
                  onMouseEnter={e => { e.target.style.color='#fff'; e.target.style.background='rgba(255,255,255,0.08)'; }}
                  onMouseLeave={e => { e.target.style.color='rgba(255,255,255,0.75)'; e.target.style.background='transparent'; }}>
                  {l}
                </button>
              ))}
            </div>

            {/* Auth buttons */}
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <span style={{ fontSize:'0.875rem', color:'rgba(255,255,255,0.65)' }}>
                    Hi, <span style={{ color:'#fff', fontWeight:600 }}>{user?.name}</span>
                  </span>
                  <div onClick={() => navigate('/profile')}
                    style={{ width:34, height:34, borderRadius:'50%', cursor:'pointer',
                      background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                      display:'flex', alignItems:'center', justifyContent:'center',
                      color:'#fff', fontWeight:700, fontSize:'0.875rem',
                      boxShadow:'0 0 16px rgba(99,102,241,0.50)',
                      transition:'transform 200ms ease' }}
                    onMouseEnter={e => e.currentTarget.style.transform='scale(1.12)'}
                    onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}>
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <button onClick={handleLogout}
                    style={{ display:'flex', alignItems:'center', gap:4, padding:'6px 12px',
                      borderRadius:'8px', background:'rgba(239,68,68,0.15)',
                      border:'1px solid rgba(239,68,68,0.30)',
                      color:'rgba(252,165,165,0.90)', fontSize:'0.8rem',
                      cursor:'pointer', transition:'all 200ms ease' }}
                    onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.28)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='rgba(239,68,68,0.15)'; }}>
                    <LogOut size={13}/> Logout
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => navigate('/signin')}
                    style={{ padding:'7px 18px', borderRadius:'10px', fontSize:'0.875rem',
                      background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.18)',
                      color:'rgba(255,255,255,0.85)', cursor:'pointer', fontWeight:500,
                      transition:'all 200ms ease' }}
                    onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.13)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.07)'; }}>
                    Sign In
                  </button>
                  <button onClick={() => navigate('/signin')}
                    style={{ padding:'8px 20px', borderRadius:'10px', fontSize:'0.875rem',
                      background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
                      color:'#fff', cursor:'pointer', fontWeight:600,
                      boxShadow:'0 4px 20px rgba(99,102,241,0.45)',
                      transition:'all 280ms ease', border:'none' }}
                    onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px) scale(1.04)'; e.currentTarget.style.boxShadow='0 8px 32px rgba(99,102,241,0.60)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 4px 20px rgba(99,102,241,0.45)'; }}>
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ───────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 px-4">
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left — text */}
            <div className="animate-slide-up text-center lg:text-left">
              <div style={{ display:'inline-flex', alignItems:'center', gap:8, marginBottom:'1.5rem',
                padding:'6px 16px', borderRadius:'9999px',
                background:'rgba(99,102,241,0.15)', border:'1px solid rgba(99,102,241,0.35)',
                color:'#a5b4fc', fontSize:'0.8rem', fontWeight:600 }}>
                <Sparkles size={13} />
                {isAuthenticated ? `Welcome back, ${user?.name}!` : 'The #1 Event Platform'}
              </div>

              <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'clamp(2.6rem,6vw,4.5rem)',
                fontWeight:800, lineHeight:1.08, marginBottom:'1.5rem', color:'#fff' }}>
                {isAuthenticated ? 'Explore More' : 'Discover'}
                <span style={{ display:'block',
                  background:'linear-gradient(135deg,#818cf8 0%,#c084fc 40%,#f472b6 80%)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
                  backgroundSize:'200% auto', animation:'shimmer 4s linear infinite' }}>
                  {isAuthenticated ? 'Amazing Events' : 'Amazing Events'}
                </span>
                <span style={{ display:'block', fontSize:'70%', color:'rgba(255,255,255,0.55)',
                  fontWeight:500, marginTop:'0.25rem' }}>Near You, Right Now</span>
              </h1>

              <p style={{ fontSize:'1.15rem', color:'rgba(255,255,255,0.65)', lineHeight:1.75,
                maxWidth:'500px', margin: 'auto auto 2.5rem' }}>
                {isAuthenticated
                  ? `You're logged in as ${user?.role === 'admin' ? 'an admin' : 'a member'}. Explore live events and book your next unforgettable experience.`
                  : 'Join thousands of event enthusiasts. Book tickets instantly, discover experiences, and connect with your community.'}
              </p>

              <div style={{ display:'flex', flexWrap:'wrap', gap:'1rem', justifyContent: 'center' }}
                className="lg:justify-start">
                <button onClick={() => navigate(isAuthenticated ? '/dashboard' : '/signin')}
                  style={{ display:'flex', alignItems:'center', gap:8, padding:'14px 32px',
                    borderRadius:'14px', background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
                    color:'#fff', fontWeight:700, fontSize:'1rem', cursor:'pointer', border:'none',
                    boxShadow:'0 8px 32px rgba(99,102,241,0.50)', transition:'all 280ms ease' }}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px) scale(1.04)'; e.currentTarget.style.boxShadow='0 16px 48px rgba(99,102,241,0.65)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 8px 32px rgba(99,102,241,0.50)'; }}>
                  <Zap size={18} />
                  {isAuthenticated ? 'Browse Events' : 'Explore Now'}
                  <ArrowRight size={16} />
                </button>
                <button onClick={() => navigate('/dashboard')}
                  style={{ display:'flex', alignItems:'center', gap:8, padding:'14px 32px',
                    borderRadius:'14px', background:'rgba(255,255,255,0.07)',
                    border:'1px solid rgba(255,255,255,0.20)',
                    color:'rgba(255,255,255,0.85)', fontWeight:600, fontSize:'1rem',
                    cursor:'pointer', backdropFilter:'blur(12px)',
                    transition:'all 280ms ease' }}
                  onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.13)'; e.currentTarget.style.transform='translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.07)'; e.currentTarget.style.transform=''; }}>
                  <Play size={16} />
                  View All Events
                </button>
              </div>
            </div>

            {/* Right — 3D tilt hero card */}
            <div className="hidden lg:flex justify-center items-center">
              <div ref={heroRef} style={{ width:'100%', maxWidth:'440px',
                transition:'transform 0.3s ease-out', transformStyle:'preserve-3d' }}>
                <div style={{ background:'rgba(255,255,255,0.07)', backdropFilter:'blur(28px)',
                  WebkitBackdropFilter:'blur(28px)', border:'1px solid rgba(255,255,255,0.18)',
                  borderRadius:'24px', padding:'2rem', position:'relative', overflow:'hidden',
                  boxShadow:'0 32px 80px rgba(0,0,0,0.55), 0 0 60px rgba(99,102,241,0.18)' }}>
                  {/* Shimmer */}
                  <div style={{ position:'absolute', inset:0, borderRadius:'inherit', pointerEvents:'none',
                    background:'linear-gradient(135deg,rgba(255,255,255,0.14) 0%,rgba(255,255,255,0.03) 50%,transparent 100%)' }} />
                  {/* Mini event cards stack */}
                  {FEATURED.map((ev, i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px',
                      borderRadius:'14px', marginBottom: i < 2 ? '10px' : 0,
                      background:`linear-gradient(135deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))`,
                      border:'1px solid rgba(255,255,255,0.12)',
                      transform:`translateZ(${(i+1)*6}px)`,
                      animation:`slide-up 0.5s ease both ${i*0.1+0.3}s` }}>
                      <div style={{ width:44, height:44, borderRadius:'12px', flexShrink:0,
                        background:`linear-gradient(135deg,${ev.gradient.split(' ')[1]},${ev.gradient.split(' ')[3]})` }} />
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:'0.8rem', fontWeight:600, color:'#fff', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{ev.title}</div>
                        <div style={{ fontSize:'0.7rem', color:'rgba(255,255,255,0.55)', marginTop:2 }}>{ev.date} · {ev.location}</div>
                      </div>
                      <div style={{ padding:'3px 10px', borderRadius:'9999px', fontSize:'0.7rem',
                        fontWeight:700, background:'rgba(99,102,241,0.25)',
                        border:'1px solid rgba(99,102,241,0.45)', color:'#a5b4fc', flexShrink:0 }}>
                        {ev.price}
                      </div>
                    </div>
                  ))}
                  {/* Floating badge */}
                  <div style={{ position:'absolute', top:-12, right:20, padding:'6px 16px',
                    borderRadius:'9999px', background:'linear-gradient(135deg,#6366f1,#ec4899)',
                    color:'#fff', fontSize:'0.75rem', fontWeight:700,
                    boxShadow:'0 4px 20px rgba(99,102,241,0.55)' }}>
                    🎟️ Live Booking
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-20 animate-slide-up delay-300">
            {STATS.map(({ value, label, icon: Icon, color }) => (
              <div key={label} className="glass-card glass-card-shimmer text-center p-6"
                style={{ borderRadius:'18px' }}>
                <div style={{ width:44, height:44, borderRadius:'12px', margin:'0 auto 12px',
                  background:`linear-gradient(135deg,var(--tw-gradient-stops))`,
                  backgroundImage:`linear-gradient(135deg,${color.split('-')[1] === 'blue' ? '#60a5fa' : color.includes('purple') ? '#a78bfa' : color.includes('pink') ? '#f472b6' : '#67e8f9'},${color.includes('indigo') ? '#818cf8' : color.includes('fuchsia') ? '#e879f9' : color.includes('rose') ? '#fb7185' : '#38bdf8'})`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  boxShadow:`0 8px 24px rgba(0,0,0,0.30)` }}>
                  <Icon size={20} color="#fff" />
                </div>
                <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.75rem',
                  fontWeight:800, background:'linear-gradient(135deg,#a5b4fc,#c084fc)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                  {value}
                </div>
                <div style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.55)', marginTop:4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ───────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, marginBottom:'1rem',
              padding:'6px 18px', borderRadius:'9999px',
              background:'rgba(139,92,246,0.15)', border:'1px solid rgba(139,92,246,0.35)',
              color:'#c4b5fd', fontSize:'0.8rem', fontWeight:600 }}>
              <Star size={13} /> Why EventHub
            </div>
            <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'clamp(2rem,5vw,3rem)',
              fontWeight:800, color:'#fff', marginBottom:'1rem' }}>
              Built for the best{' '}
              <span style={{ background:'linear-gradient(135deg,#818cf8,#c084fc,#f472b6)',
                WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                experience
              </span>
            </h2>
            <p style={{ color:'rgba(255,255,255,0.55)', fontSize:'1.1rem', maxWidth:'500px', margin:'0 auto' }}>
              Everything you need to discover, book, and enjoy events — in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, label, desc, color, glow }, i) => (
              <div key={label} className="glass-card-glow" style={{ padding:'2rem', animationDelay:`${i*0.08}s`,
                animation:'card-entrance 0.6s ease both', animationDelay:`${i*0.1}s` }}>
                <div style={{ position:'relative', zIndex:1 }}>
                  <div style={{ width:56, height:56, borderRadius:'16px', marginBottom:'1.25rem',
                    background:`linear-gradient(135deg,var(--from,#6366f1),var(--to,#8b5cf6))`,
                    backgroundImage:`linear-gradient(135deg,${color.split(' ')[0].replace('from-','').includes('blue') ? '#3b82f6' : color.includes('green') ? '#10b981' : color.includes('purple') ? '#8b5cf6' : color.includes('orange') ? '#f59e0b' : color.includes('pink') ? '#ec4899' : '#6366f1'},${color.includes('cyan') ? '#06b6d4' : color.includes('emerald') ? '#059669' : color.includes('violet') ? '#7c3aed' : color.includes('amber') ? '#d97706' : color.includes('rose') ? '#e11d48' : '#4f46e5'})`,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    boxShadow:`0 12px 32px ${glow}` }}>
                    <Icon size={26} color="#fff" />
                  </div>
                  <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.1rem',
                    color:'#fff', marginBottom:'0.6rem' }}>{label}</h3>
                  <p style={{ color:'rgba(255,255,255,0.55)', fontSize:'0.9rem', lineHeight:1.65 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Events ─────────────────────────────────── */}
      <section className="py-24 px-4"
        style={{ background:'rgba(255,255,255,0.02)', borderTop:'1px solid rgba(255,255,255,0.06)',
          borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'clamp(2rem,5vw,3rem)',
              fontWeight:800, color:'#fff', marginBottom:'1rem' }}>
              Featured{' '}
              <span style={{ background:'linear-gradient(135deg,#818cf8,#c084fc,#f472b6)',
                WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                Events
              </span>
            </h2>
            <p style={{ color:'rgba(255,255,255,0.55)', fontSize:'1.1rem' }}>
              Don't miss out on these incredible upcoming experiences
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURED.map((ev, i) => (
              <div key={i} className="glass-card overflow-hidden"
                style={{ borderRadius:'24px', animation:`card-entrance 0.6s ease both ${i*0.15}s` }}>
                {/* Image area */}
                <div style={{ height:'220px', position:'relative', overflow:'hidden',
                  background:`linear-gradient(135deg,${ev.gradient.replace('from-','').replace('via-','').replace('to-','').split('-').map((c,j)=>[`#${j===0?'2563eb':j===1?'4f46e5':'6d28d9'}`]).join(',')})` }}>
                  <div className={`w-full h-full bg-gradient-to-br ${ev.gradient}`} />
                  {/* Shimmer overlay */}
                  <div style={{ position:'absolute', inset:0,
                    background:'linear-gradient(135deg,rgba(255,255,255,0.15) 0%,transparent 60%)' }} />
                  {/* Category badge */}
                  <div style={{ position:'absolute', bottom:14, left:14 }}>
                    <span className={`badge ${ev.badge}`}>{ev.cat}</span>
                  </div>
                  {/* Price */}
                  <div style={{ position:'absolute', top:14, right:14, padding:'5px 14px',
                    borderRadius:'9999px', background:'rgba(0,0,0,0.40)', backdropFilter:'blur(8px)',
                    border:'1px solid rgba(255,255,255,0.20)', color:'#fff',
                    fontSize:'0.85rem', fontWeight:700 }}>
                    {ev.price}
                  </div>
                </div>
                {/* Content */}
                <div style={{ padding:'1.5rem' }}>
                  <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700,
                    fontSize:'1.1rem', color:'#fff', marginBottom:'0.75rem' }}>{ev.title}</h3>
                  <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:'1.25rem' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, color:'rgba(255,255,255,0.55)', fontSize:'0.85rem' }}>
                      <Clock size={14} /> {ev.date}
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:8, color:'rgba(255,255,255,0.55)', fontSize:'0.85rem' }}>
                      <MapPin size={14} /> {ev.location}
                    </div>
                  </div>
                  <button onClick={() => navigate('/dashboard')}
                    style={{ width:'100%', padding:'11px', borderRadius:'12px', border:'none',
                      background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'#fff',
                      fontWeight:600, fontSize:'0.9rem', cursor:'pointer',
                      transition:'all 240ms ease', boxShadow:'0 4px 16px rgba(99,102,241,0.35)' }}
                    onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 28px rgba(99,102,241,0.55)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 4px 16px rgba(99,102,241,0.35)'; }}>
                    Get Tickets <ChevronRight size={15} style={{ display:'inline', marginLeft:4 }} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button onClick={() => navigate('/dashboard')}
              style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'14px 40px',
                borderRadius:'14px', background:'rgba(255,255,255,0.07)',
                border:'1px solid rgba(255,255,255,0.18)', color:'rgba(255,255,255,0.85)',
                fontWeight:600, fontSize:'1rem', cursor:'pointer', transition:'all 260ms ease' }}
              onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.13)'; e.currentTarget.style.transform='translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.07)'; e.currentTarget.style.transform=''; }}>
              View All Events <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer style={{ borderTop:'1px solid rgba(255,255,255,0.08)', padding:'3rem 1rem',
        background:'rgba(255,255,255,0.02)' }}>
        <div className="max-w-7xl mx-auto text-center">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginBottom:'1rem' }}>
            <div style={{ width:36, height:36, borderRadius:'10px',
              background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:'0 0 20px rgba(99,102,241,0.50)' }}>
              <Calendar size={18} color="#fff" />
            </div>
            <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.3rem',
              background:'linear-gradient(135deg,#a5b4fc,#c084fc,#f472b6)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              EventHub
            </span>
          </div>
          <p style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.875rem', marginBottom:'1.5rem', maxWidth:'400px', margin:'0 auto 1.5rem' }}>
            Your gateway to amazing experiences. Join millions of event enthusiasts.
          </p>
          <div style={{ display:'flex', justifyContent:'center', gap:'2rem', marginBottom:'1.5rem' }}>
            {['Privacy','Terms','Support'].map(l => (
              <a key={l} href="#"
                style={{ color:'rgba(255,255,255,0.40)', fontSize:'0.875rem', textDecoration:'none',
                  transition:'color 200ms ease' }}
                onMouseEnter={e => e.target.style.color='rgba(255,255,255,0.80)'}
                onMouseLeave={e => e.target.style.color='rgba(255,255,255,0.40)'}>
                {l}
              </a>
            ))}
          </div>
          <p style={{ color:'rgba(255,255,255,0.25)', fontSize:'0.8rem' }}>
            © 2025 EventHub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
