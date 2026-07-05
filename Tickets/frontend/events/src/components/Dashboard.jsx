import React, { useState, useEffect, useCallback } from 'react';
import sampleEvents from '../data/sampleEvents';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, Calendar, MapPin, Users, DollarSign, Search, Filter, RefreshCw, ChevronDown, Sparkles, Tag } from 'lucide-react';
import Booking from './Booking';
import Profile from './Profile';

/* ── helpers ── */
const getCookie = (n) => { const v=`; ${document.cookie}`; const p=v.split(`; ${n}=`); if(p.length===2) return p.pop().split(';').shift(); return null; };
const useReducedMotion = () => {
  const [p,setP] = React.useState(() => window.matchMedia('(prefers-reduced-motion:reduce)').matches);
  React.useEffect(() => { const mq=window.matchMedia('(prefers-reduced-motion:reduce)'); const h=(e)=>setP(e.matches); mq.addEventListener('change',h); return ()=>mq.removeEventListener('change',h); },[]);
  return p;
};

/* ── glass input ── */
const GInput = ({ icon:Icon, value, onChange, placeholder, type='text', id, children, isSelect }) => (
  <div style={{ position:'relative' }}>
    {Icon && <Icon size={16} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)',
      color:'rgba(255,255,255,0.35)', pointerEvents:'none', zIndex:1 }} />}
    {isSelect
      ? <select id={id} value={value} onChange={onChange}
          style={{ width:'100%', padding:'11px 12px 11px 38px', borderRadius:'10px',
            background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)',
            color:'rgba(255,255,255,0.88)', fontSize:'0.875rem', outline:'none', cursor:'pointer', appearance:'none' }}>
          {children}
        </select>
      : <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder}
          style={{ width:'100%', padding:'11px 12px 11px 38px', borderRadius:'10px',
            background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)',
            color:'rgba(255,255,255,0.88)', fontSize:'0.875rem', outline:'none' }}
          onFocus={e=>{ e.target.style.borderColor='#6366f1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,0.18)'; e.target.style.background='rgba(99,102,241,0.08)'; }}
          onBlur={e=>{ e.target.style.borderColor='rgba(255,255,255,0.14)'; e.target.style.boxShadow='none'; e.target.style.background='rgba(255,255,255,0.06)'; }} />}
    {isSelect && <ChevronDown size={14} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', color:'rgba(255,255,255,0.40)', pointerEvents:'none' }} />}
  </div>
);

/* ── modal form field ── */
const MField = ({ label, children }) => (
  <div>
    <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'rgba(255,255,255,0.60)',
      marginBottom:5, letterSpacing:'0.04em' }}>{label}</label>
    {children}
  </div>
);
const MInput = ({ type='text', value, onChange, required, min, step, placeholder }) => (
  <input type={type} value={value} onChange={onChange} required={required} min={min} step={step} placeholder={placeholder}
    style={{ width:'100%', padding:'10px 12px', borderRadius:'10px',
      background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)',
      color:'rgba(255,255,255,0.90)', fontSize:'0.875rem', outline:'none' }}
    onFocus={e=>{ e.target.style.borderColor='#6366f1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,0.18)'; }}
    onBlur={e=>{ e.target.style.borderColor='rgba(255,255,255,0.14)'; e.target.style.boxShadow='none'; }} />
);
const MTextarea = ({ value, onChange, rows=3 }) => (
  <textarea value={value} onChange={onChange} rows={rows}
    style={{ width:'100%', padding:'10px 12px', borderRadius:'10px',
      background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)',
      color:'rgba(255,255,255,0.90)', fontSize:'0.875rem', outline:'none', resize:'vertical', fontFamily:'inherit' }}
    onFocus={e=>{ e.target.style.borderColor='#6366f1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,0.18)'; }}
    onBlur={e=>{ e.target.style.borderColor='rgba(255,255,255,0.14)'; e.target.style.boxShadow='none'; }} />
);
const MSelect = ({ value, onChange, required, children }) => (
  <select value={value} onChange={onChange} required={required}
    style={{ width:'100%', padding:'10px 12px', borderRadius:'10px',
      background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)',
      color:'rgba(255,255,255,0.90)', fontSize:'0.875rem', outline:'none', cursor:'pointer' }}>
    {children}
  </select>
);

const CATS = ['all','music','sports','arts','business','food'];
const CAT_COLORS = {
  music:'#ec4899', sports:'#f59e0b', arts:'#8b5cf6', business:'#06b6d4', food:'#10b981', default:'#6366f1'
};

const Dashboard = () => {
  const prefersReduced = useReducedMotion();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [allEvents, setAllEvents] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showUpdate, setShowUpdate] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedEventForBooking, setSelectedEventForBooking] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);
  const emptyCreate = { title:'', description:'', category:'', date:'', location:'', seats:'', price:'' };
  const [createData, setCreateData] = useState(emptyCreate);
  const [updateData, setUpdateData] = useState({ title:'', description:'', category:'', date:'', location:'', price:'' });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchEvents = useCallback(async () => {
    try {
      setEventsLoading(true);
      const res = await axios.get('http://localhost:8060/api/events');
      setAllEvents(res.data);
    } catch {
      setAllEvents(sampleEvents);
    } finally { setEventsLoading(false); }
  }, []);

  useEffect(() => {
    const userCookie = getCookie('user');
    const token = getCookie('token');
    if (userCookie && token) {
      try { const u = JSON.parse(userCookie); setUser(u); setIsAdmin(u.role === 'admin'); } catch {}
    }
    fetchEvents();
  }, [fetchEvents]);

  const showMsg = (msg, type) => { setMessage(msg); setMessageType(type); setTimeout(() => { setMessage(''); setMessageType(''); }, 3000); };

  const handleCreateEvent = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const token = getCookie('token');
      await axios.post('http://localhost:8060/api/events',
        { ...createData, date: new Date(createData.date).toISOString(), seats: parseInt(createData.seats), price: parseFloat(createData.price)||0 },
        { headers: { Authorization:`Bearer ${token}` } });
      showMsg('Event created!','success'); setShowCreate(false); setCreateData(emptyCreate); await fetchEvents();
    } catch(err) { showMsg(err.response?.data?.message||'Failed to create event','error'); }
    finally { setLoading(false); }
  };

  const handleUpdateEvent = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const token = getCookie('token');
      await axios.put(`http://localhost:8060/api/events/${selectedEvent.id}`,
        { ...updateData, date: updateData.date ? new Date(updateData.date).toISOString() : undefined, price: updateData.price ? parseFloat(updateData.price) : undefined },
        { headers: { Authorization:`Bearer ${token}` } });
      showMsg('Event updated!','success'); setShowUpdate(false); setSelectedEvent(null); await fetchEvents();
    } catch(err) { showMsg(err.response?.data?.message||'Failed to update event','error'); }
    finally { setLoading(false); }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    setLoading(true);
    try {
      const token = getCookie('token');
      await axios.delete(`http://localhost:8060/api/events/${id}`, { headers:{ Authorization:`Bearer ${token}` }});
      showMsg('Event deleted','success'); await fetchEvents();
    } catch(err) { showMsg(err.response?.data?.message||'Failed to delete event','error'); }
    finally { setLoading(false); }
  };

  const openUpdate = (ev) => {
    setSelectedEvent(ev);
    setUpdateData({ title:ev.title, description:ev.description||'', category:ev.category, date:ev.date?new Date(ev.date).toISOString().split('T')[0]:'', location:ev.location, price:ev.price?.toString()||'' });
    setShowUpdate(true);
  };

  const filteredEvents = allEvents.filter(ev => {
    if (!ev?.title) return false;
    const s = debouncedSearch.toLowerCase();
    const matchSearch = !s || [ev.title,ev.location,ev.description,ev.category].some(f=>f?.toLowerCase().includes(s));
    const matchCat = filterCat==='all' || ev.category?.toLowerCase()===filterCat;
    return matchSearch && matchCat;
  }).sort((a,b) => new Date(a.date)-new Date(b.date));

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US',{ weekday:'short',year:'numeric',month:'short',day:'numeric' });
  const formatPrice = (p) => (!p||p===0||p==='0') ? 'Free' : `$${parseFloat(p).toFixed(2)}`;
  const catColor = (c) => CAT_COLORS[c?.toLowerCase()] || CAT_COLORS.default;

  if (currentView==='profile') return <Profile onBack={() => setCurrentView('dashboard')} />;
  if (currentView==='booking' && selectedEventForBooking) {
    const bookedSeats = selectedEventForBooking.seats?.filter(s=>s.isBooked).map(s=>parseInt(s.number.replace('S',''))) || [];
    const total = Math.max(selectedEventForBooking.seats?.length||0, 50);
    return <Booking event={selectedEventForBooking} onBack={() => { setCurrentView('dashboard'); setSelectedEventForBooking(null); }} bookedSeats={bookedSeats} totalSeats={total} onBookingUpdate={fetchEvents} />;
  }

  return (
    <div style={{ minHeight:'100vh', padding:'1.5rem', fontFamily:"'Inter',sans-serif",
      background:'linear-gradient(145deg,#050816 0%,#0d0b2e 50%,#0a1628 100%)', position:'relative' }}>

      {/* Orbs */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', overflow:'hidden', zIndex:0 }}>
        <div style={{ position:'absolute', top:'-12%', right:'-10%', width:'480px', height:'480px',
          borderRadius:'50%', background:'radial-gradient(circle,rgba(99,102,241,0.22) 0%,transparent 70%)',
          filter:'blur(90px)', animation:'pulse-slow 10s ease-in-out infinite' }} />
        <div style={{ position:'absolute', bottom:'-12%', left:'-10%', width:'440px', height:'440px',
          borderRadius:'50%', background:'radial-gradient(circle,rgba(139,92,246,0.18) 0%,transparent 70%)',
          filter:'blur(90px)', animation:'pulse-slow 12s ease-in-out infinite 3s' }} />
      </div>

      <div style={{ maxWidth:'1400px', margin:'0 auto', position:'relative', zIndex:1 }}>
        {/* ── Header ── */}
        <div style={{ marginBottom:'2rem', animation:'slide-up 0.6s ease both' }}>
          <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:'1rem' }}>
            <div>
              <div style={{ display:'inline-flex', alignItems:'center', gap:6, marginBottom:'0.5rem',
                padding:'4px 14px', borderRadius:'9999px',
                background:'rgba(99,102,241,0.15)', border:'1px solid rgba(99,102,241,0.30)',
                color:'#a5b4fc', fontSize:'0.75rem', fontWeight:600 }}>
                <Sparkles size={12} /> Live Events
              </div>
              <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'clamp(1.8rem,4vw,2.6rem)',
                fontWeight:800, color:'#fff', marginBottom:'0.3rem' }}>
                Upcoming{' '}
                <span style={{ background:'linear-gradient(135deg,#818cf8,#c084fc,#f472b6)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                  Events
                </span>
              </h1>
              <p style={{ color:'rgba(255,255,255,0.55)', fontSize:'0.95rem' }}>
                Discover and book amazing experiences happening near you
              </p>
            </div>

            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              {isAdmin && (
                <button onClick={() => setShowCreate(true)}
                  style={{ display:'flex', alignItems:'center', gap:7, padding:'10px 20px',
                    borderRadius:'12px', background:'linear-gradient(135deg,#10b981,#059669)',
                    color:'#fff', fontWeight:600, fontSize:'0.875rem', cursor:'pointer', border:'none',
                    boxShadow:'0 4px 16px rgba(16,185,129,0.40)', transition:'all 240ms ease' }}
                  onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(16,185,129,0.55)'; }}
                  onMouseLeave={e=>{ e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 4px 16px rgba(16,185,129,0.40)'; }}>
                  <Plus size={16}/> Create Event
                </button>
              )}
              {user && (
                <button onClick={() => setCurrentView('profile')}
                  style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 16px',
                    borderRadius:'12px', background:'rgba(255,255,255,0.07)',
                    border:'1px solid rgba(255,255,255,0.16)', cursor:'pointer', transition:'all 220ms ease' }}
                  onMouseEnter={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.13)'; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.07)'; }}>
                  <div style={{ width:28, height:28, borderRadius:'50%',
                    background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    color:'#fff', fontWeight:700, fontSize:'0.8rem',
                    boxShadow:'0 0 12px rgba(99,102,241,0.45)' }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize:'0.8rem', fontWeight:600, color:'#fff', lineHeight:1 }}>{user.name}</div>
                    {isAdmin && <div style={{ fontSize:'0.68rem', color:'#c4b5fd', marginTop:2 }}>Admin</div>}
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Message ── */}
        {message && (
          <div style={{ marginBottom:'1.5rem', padding:'13px 18px', borderRadius:'14px', textAlign:'center',
            fontSize:'0.875rem', fontWeight:500, animation:'slide-up 0.3s ease both',
            background: messageType==='success' ? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.18)',
            border: `1px solid ${messageType==='success' ? 'rgba(16,185,129,0.40)' : 'rgba(239,68,68,0.40)'}`,
            color: messageType==='success' ? '#6ee7b7' : '#fca5a5' }}>
            {messageType==='success' ? '✓ ' : '✗ '}{message}
          </div>
        )}

        {/* ── Search & Filter Bar ── */}
        <div style={{ marginBottom:'2rem', padding:'1.25rem 1.5rem', borderRadius:'18px',
          background:'rgba(255,255,255,0.05)', backdropFilter:'blur(24px)',
          border:'1px solid rgba(255,255,255,0.12)',
          boxShadow:'0 4px 24px rgba(0,0,0,0.30)', animation:'slide-up 0.6s ease both 0.1s' }}>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'0.75rem', alignItems:'center' }}>
            <div style={{ flex:'1', minWidth:'200px' }}>
              <GInput icon={Search} value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}
                placeholder="Search events, locations, categories…" />
            </div>
            <div style={{ width:'180px' }}>
              <GInput icon={Filter} value={filterCat} onChange={e=>setFilterCat(e.target.value)} isSelect>
                {CATS.map(c => <option key={c} value={c} style={{background:'#1e1b4b'}}>{c==='all'?'All Categories':c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
              </GInput>
            </div>
            <button onClick={fetchEvents} disabled={eventsLoading}
              style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 16px', borderRadius:'10px',
                background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.14)',
                color:'rgba(255,255,255,0.75)', cursor:'pointer', fontSize:'0.875rem',
                transition:'all 200ms ease' }}
              onMouseEnter={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.13)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.07)'; }}>
              <RefreshCw size={14} style={{ animation: eventsLoading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
            </button>
          </div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:'0.75rem', flexWrap:'wrap', gap:8 }}>
            <span style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.45)' }}>
              Showing <b style={{color:'rgba(255,255,255,0.80)'}}>{filteredEvents.length}</b> of {allEvents.length} events
              {searchTerm && ` · "${searchTerm}"`}
              {filterCat !== 'all' && ` · ${filterCat}`}
            </span>
            {(searchTerm || filterCat !== 'all') && (
              <button onClick={()=>{ setSearchTerm(''); setFilterCat('all'); }}
                style={{ background:'none', border:'none', cursor:'pointer', fontSize:'0.8rem',
                  color:'#818cf8', fontWeight:600 }}
                onMouseEnter={e=>e.target.style.color='#c084fc'}
                onMouseLeave={e=>e.target.style.color='#818cf8'}>
                Clear filters ×
              </button>
            )}
          </div>
        </div>

        {/* ── Events Grid ── */}
        {eventsLoading ? (
          <div style={{ padding:'5rem', textAlign:'center' }}>
            <div style={{ width:56, height:56, borderRadius:'50%', margin:'0 auto 1rem',
              border:'3px solid rgba(99,102,241,0.25)', borderTopColor:'#6366f1',
              animation:'spin 0.8s linear infinite' }} />
            <p style={{ color:'rgba(255,255,255,0.55)', fontSize:'1rem' }}>Loading events…</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div style={{ padding:'5rem 1rem', textAlign:'center',
            background:'rgba(255,255,255,0.04)', backdropFilter:'blur(16px)',
            border:'1px solid rgba(255,255,255,0.10)', borderRadius:'20px' }}>
            <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🎫</div>
            <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.3rem', fontWeight:700,
              color:'#fff', marginBottom:'0.5rem' }}>
              {(searchTerm||filterCat!=='all') ? 'No matching events' : 'No events yet'}
            </h3>
            <p style={{ color:'rgba(255,255,255,0.45)', marginBottom:'1.5rem' }}>
              {(searchTerm||filterCat!=='all') ? 'Try different search or filters' : 'Check back soon!'}
            </p>
            {(searchTerm||filterCat!=='all') && (
              <button onClick={()=>{ setSearchTerm(''); setFilterCat('all'); }}
                style={{ padding:'10px 24px', borderRadius:'12px', cursor:'pointer', border:'none',
                  background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'#fff', fontWeight:600 }}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:'1.5rem' }}>
            {filteredEvents.map((event, idx) => (
              <div key={event.id}
                className={prefersReduced ? 'glass-card' : 'glass-card card-3d'}
                style={{ borderRadius:'20px', overflow:'hidden', cursor:'default',
                  animationDelay:`${idx*0.06}s`,
                  boxShadow: hoveredCard===event.id
                    ? `0 24px 64px rgba(0,0,0,0.55), 0 0 40px ${catColor(event.category)}30`
                    : '0 8px 32px rgba(0,0,0,0.40)' }}
                onMouseEnter={() => setHoveredCard(event.id)}
                onMouseLeave={() => setHoveredCard(null)}>

                {/* Image */}
                <div style={{ position:'relative', height:'180px', overflow:'hidden' }}>
                  {event.image ? (
                    <img src={event.image} alt={event.title}
                      style={{ width:'100%', height:'100%', objectFit:'cover',
                        transition:'transform 500ms ease',
                        transform: hoveredCard===event.id ? 'scale(1.10)' : 'scale(1)' }} />
                  ) : (
                    <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center',
                      background:`linear-gradient(135deg,${catColor(event.category)}66,${catColor(event.category)}33)` }}>
                      <Calendar size={40} style={{ color:`${catColor(event.category)}`, opacity:0.7 }} />
                    </div>
                  )}
                  {/* Dark overlay */}
                  <div style={{ position:'absolute', inset:0,
                    background:'linear-gradient(to top, rgba(0,0,0,0.60) 0%, transparent 55%)' }} />
                  {/* Price badge */}
                  <div style={{ position:'absolute', top:12, right:12, padding:'4px 12px',
                    borderRadius:'9999px', backdropFilter:'blur(10px)',
                    background:'rgba(0,0,0,0.45)', border:'1px solid rgba(255,255,255,0.22)',
                    color:'#fff', fontSize:'0.8rem', fontWeight:700 }}>
                    {formatPrice(event.price||0)}
                  </div>
                  {/* Category dot */}
                  {event.category && (
                    <div style={{ position:'absolute', bottom:12, left:12, display:'flex', alignItems:'center', gap:6,
                      padding:'3px 10px', borderRadius:'9999px', backdropFilter:'blur(8px)',
                      background:'rgba(0,0,0,0.40)', border:`1px solid ${catColor(event.category)}55`,
                      color: catColor(event.category), fontSize:'0.72rem', fontWeight:700 }}>
                      <div style={{ width:6, height:6, borderRadius:'50%', background:catColor(event.category) }} />
                      {event.category.charAt(0).toUpperCase()+event.category.slice(1)}
                    </div>
                  )}
                  {isAdmin && (
                    <div style={{ position:'absolute', top:12, left:12, padding:'3px 8px',
                      borderRadius:'6px', background:'rgba(99,102,241,0.80)',
                      color:'#fff', fontSize:'0.65rem', fontWeight:700 }}>
                      ID:{event.id}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div style={{ padding:'1.25rem' }}>
                  <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1rem',
                    color:'#fff', marginBottom:'0.75rem', lineHeight:1.3,
                    display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                    {event.title}
                  </h3>
                  <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:'1rem' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:7,
                      color:'rgba(255,255,255,0.55)', fontSize:'0.8rem' }}>
                      <Calendar size={13} style={{ flexShrink:0 }} /> {formatDate(event.date)}
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:7,
                      color:'rgba(255,255,255,0.55)', fontSize:'0.8rem' }}>
                      <MapPin size={13} style={{ flexShrink:0 }} />
                      <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{event.location}</span>
                    </div>
                  </div>
                  {event.description && (
                    <p style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.38)', marginBottom:'1rem',
                      display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                      {event.description}
                    </p>
                  )}

                  {/* Actions */}
                  <button onClick={() => { const ev=allEvents.find(e=>e.id===event.id); if(ev){setSelectedEventForBooking(ev);setCurrentView('booking');} }}
                    style={{ width:'100%', padding:'11px', borderRadius:'12px', border:'none', cursor:'pointer',
                      background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                      color:'#fff', fontWeight:700, fontSize:'0.875rem', marginBottom: isAdmin?'8px':'0',
                      boxShadow:'0 4px 16px rgba(99,102,241,0.35)', transition:'all 240ms ease' }}
                    onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 28px rgba(99,102,241,0.55)'; }}
                    onMouseLeave={e=>{ e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 4px 16px rgba(99,102,241,0.35)'; }}>
                    Book Now
                  </button>

                  {isAdmin && (
                    <div style={{ display:'flex', gap:8 }}>
                      <button onClick={() => openUpdate(event)}
                        style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:5,
                          padding:'8px', borderRadius:'10px', border:'none', cursor:'pointer',
                          background:'linear-gradient(135deg,#f59e0b,#d97706)', color:'#fff',
                          fontWeight:600, fontSize:'0.8rem', transition:'all 200ms ease' }}
                        onMouseEnter={e=>e.currentTarget.style.transform='translateY(-1px)'}
                        onMouseLeave={e=>e.currentTarget.style.transform=''}>
                        <Edit2 size={13}/> Edit
                      </button>
                      <button onClick={() => handleDeleteEvent(event.id)}
                        style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:5,
                          padding:'8px', borderRadius:'10px', border:'none', cursor:'pointer',
                          background:'linear-gradient(135deg,#ef4444,#dc2626)', color:'#fff',
                          fontWeight:600, fontSize:'0.8rem', transition:'all 200ms ease' }}
                        onMouseEnter={e=>e.currentTarget.style.transform='translateY(-1px)'}
                        onMouseLeave={e=>e.currentTarget.style.transform=''}>
                        <Trash2 size={13}/> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      {(showCreate || showUpdate) && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.72)', backdropFilter:'blur(8px)',
          display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', zIndex:50,
          animation:'slide-up 0.3s ease both' }}>
          <div style={{ width:'100%', maxWidth:'480px', maxHeight:'90vh', overflowY:'auto',
            background:'rgba(13,11,46,0.95)', backdropFilter:'blur(32px)',
            border:'1px solid rgba(255,255,255,0.16)', borderRadius:'22px',
            boxShadow:'0 32px 80px rgba(0,0,0,0.70)', animation:'card-entrance 0.4s ease both' }}>
            {/* Shimmer top bar */}
            <div style={{ height:4, background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
              borderRadius:'22px 22px 0 0' }} />
            <div style={{ padding:'1.5rem 1.75rem' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
                <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:'1.3rem', color:'#fff' }}>
                  {showCreate ? '✨ Create New Event' : '✏️ Update Event'}
                </h2>
                <button onClick={() => { setShowCreate(false); setShowUpdate(false); }}
                  style={{ background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.16)',
                    borderRadius:'8px', padding:'6px', cursor:'pointer', color:'rgba(255,255,255,0.60)',
                    display:'flex', transition:'all 200ms ease' }}
                  onMouseEnter={e=>{ e.currentTarget.style.background='rgba(239,68,68,0.20)'; e.currentTarget.style.color='#fca5a5'; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.08)'; e.currentTarget.style.color='rgba(255,255,255,0.60)'; }}>
                  <X size={16}/>
                </button>
              </div>
              <form onSubmit={showCreate ? handleCreateEvent : handleUpdateEvent}
                style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <MField label="Event Title"><MInput value={showCreate?createData.title:updateData.title} required onChange={e=>showCreate?setCreateData({...createData,title:e.target.value}):setUpdateData({...updateData,title:e.target.value})} /></MField>
                <MField label="Description"><MTextarea value={showCreate?createData.description:updateData.description} onChange={e=>showCreate?setCreateData({...createData,description:e.target.value}):setUpdateData({...updateData,description:e.target.value})} /></MField>
                <MField label="Category">
                  <MSelect value={showCreate?createData.category:updateData.category} required onChange={e=>showCreate?setCreateData({...createData,category:e.target.value}):setUpdateData({...updateData,category:e.target.value})}>
                    <option value="" style={{background:'#1e1b4b'}}>Select Category</option>
                    {CATS.filter(c=>c!=='all').map(c=><option key={c} value={c} style={{background:'#1e1b4b'}}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
                  </MSelect>
                </MField>
                <MField label={showCreate?"Date & Time":"Date"}>
                  <MInput type={showCreate?"datetime-local":"date"} required value={showCreate?createData.date:updateData.date} onChange={e=>showCreate?setCreateData({...createData,date:e.target.value}):setUpdateData({...updateData,date:e.target.value})} />
                </MField>
                <MField label="Location"><MInput required value={showCreate?createData.location:updateData.location} onChange={e=>showCreate?setCreateData({...createData,location:e.target.value}):setUpdateData({...updateData,location:e.target.value})} /></MField>
                {showCreate && <MField label="Number of Seats"><MInput type="number" required min="1" value={createData.seats} onChange={e=>setCreateData({...createData,seats:e.target.value})} /></MField>}
                <MField label="Price (0 = Free)"><MInput type="number" step="0.01" min="0" placeholder="0.00" value={showCreate?createData.price:updateData.price} onChange={e=>showCreate?setCreateData({...createData,price:e.target.value}):setUpdateData({...updateData,price:e.target.value})} /></MField>
                <div style={{ display:'flex', gap:10, paddingTop:'0.5rem' }}>
                  <button type="button" onClick={() => { setShowCreate(false); setShowUpdate(false); }}
                    style={{ flex:1, padding:'11px', borderRadius:'11px', cursor:'pointer',
                      background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.16)',
                      color:'rgba(255,255,255,0.75)', fontWeight:600, fontSize:'0.875rem' }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={loading}
                    style={{ flex:1, padding:'11px', borderRadius:'11px', cursor:'pointer', border:'none',
                      background: showCreate ? 'linear-gradient(135deg,#10b981,#059669)' : 'linear-gradient(135deg,#f59e0b,#d97706)',
                      color:'#fff', fontWeight:700, fontSize:'0.875rem',
                      boxShadow: showCreate ? '0 4px 16px rgba(16,185,129,0.40)' : '0 4px 16px rgba(245,158,11,0.40)',
                      opacity: loading ? 0.6 : 1 }}>
                    {loading ? 'Saving…' : showCreate ? 'Create Event' : 'Update Event'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform:rotate(360deg); } } @keyframes pulse-slow { 0%,100%{opacity:0.35;transform:scale(1);}50%{opacity:0.60;transform:scale(1.08);} }`}</style>
    </div>
  );
};

export default Dashboard;
