import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Tag, Users, DollarSign, Clock, ArrowLeft, X, Sparkles } from 'lucide-react';
import axios from 'axios';

const getCookie = (n) => { const v=`; ${document.cookie}`; const p=v.split(`; ${n}=`); if(p.length===2) return p.pop().split(';').shift(); return null; };
const fmtDate = (d) => { const dt=new Date(d); return { date:dt.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'}), time:dt.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}) }; };
const fmtPrice = (p) => (!p||p===0||p==='0') ? 'Free' : `$${parseFloat(p).toFixed(2)}`;

const InfoRow = ({ icon:Icon, color, children }) => (
  <div style={{ display:'flex', alignItems:'flex-start', gap:10, color:'rgba(255,255,255,0.65)', fontSize:'0.875rem' }}>
    <Icon size={15} style={{ color, flexShrink:0, marginTop:1 }} />
    <span>{children}</span>
  </div>
);

const Booking = ({
  event = { id:1, title:'Summer Music Festival 2024', category:'concert', date:'2024-07-15T19:00:00Z', location:'Central Park, New York', description:'An unforgettable evening of music.', price:75.00, image:null },
  bookedSeats=[], onBack=()=>{}, totalSeats=50, onBookingUpdate=()=>{}
}) => {
  const navigate = useNavigate();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [hoveredSeat, setHoveredSeat] = useState(null);

  const minSeats = Math.max(totalSeats, 50);
  const effectiveBooked = bookedSeats.filter(s => s <= minSeats);
  const showSeats = event.category?.toLowerCase() !== 'concert';
  const dt = fmtDate(event.date);
  const total = showSeats ? selectedSeats.length * (event.price||0) : (event.price||0);

  const getSeatStatus = (n) => effectiveBooked.includes(n) ? 'booked' : selectedSeats.includes(n) ? 'selected' : 'available';

  const handleSeatClick = (n) => {
    if (effectiveBooked.includes(n) || currentBooking) return;
    setSelectedSeats(prev => prev.includes(n) ? prev.filter(s=>s!==n) : [...prev, n]);
  };

  const handleBooking = async () => {
    setLoading(true);
    try {
      const token = getCookie('token');
      if (!token) { alert('Please login to book events'); setLoading(false); return; }
      const isGA = event.category?.toLowerCase() === 'concert';
      const seats = isGA ? [] : selectedSeats.map(s=>`S${s}`);
      const res = await axios.post('http://localhost:8060/api/bookings', { eventId:event.id, seats },
        { headers:{ Authorization:`Bearer ${token}` }});
      const booking = { ...res.data, bookedSeats:isGA?[]:selectedSeats, seatNumbers:isGA?[]:seats };
      setCurrentBooking(booking);
      navigate('/payment-details', { state:{ booking, event } });
      if (onBookingUpdate) await onBookingUpdate();
    } catch(err) {
      alert(`Booking failed: ${err.response?.data?.message||'Please try again.'}`);
    } finally { setLoading(false); }
  };

  const handleCancel = async () => {
    if (!currentBooking?.id) return;
    setCancelLoading(true);
    try {
      const token = getCookie('token');
      await axios.delete(`http://localhost:8060/api/bookings/${currentBooking.id}`, { headers:{ Authorization:`Bearer ${token}` }});
      alert('Booking cancelled!');
      setCurrentBooking(null); setShowCancelModal(false); setSelectedSeats([]);
      if (onBookingUpdate) await onBookingUpdate();
    } catch(err) { alert(`Cancel failed: ${err.response?.data?.message||'Please try again.'}`); }
    finally { setCancelLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', padding:'1.5rem', fontFamily:"'Inter',sans-serif",
      background:'linear-gradient(145deg,#050816 0%,#0d0b2e 50%,#0a1628 100%)', position:'relative' }}>

      {/* Orbs */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', overflow:'hidden', zIndex:0 }}>
        <div style={{ position:'absolute', top:'-10%', right:'-8%', width:'440px', height:'440px', borderRadius:'50%',
          background:'radial-gradient(circle,rgba(99,102,241,0.22) 0%,transparent 70%)', filter:'blur(80px)',
          animation:'pulse-slow 10s ease-in-out infinite' }} />
        <div style={{ position:'absolute', bottom:'-10%', left:'-8%', width:'400px', height:'400px', borderRadius:'50%',
          background:'radial-gradient(circle,rgba(139,92,246,0.18) 0%,transparent 70%)', filter:'blur(80px)',
          animation:'pulse-slow 12s ease-in-out infinite 3s' }} />
      </div>

      <div style={{ maxWidth:'1200px', margin:'0 auto', position:'relative', zIndex:1 }}>
        {/* Header */}
        <div style={{ marginBottom:'1.5rem', animation:'slide-up 0.5s ease both' }}>
          <button onClick={onBack}
            style={{ display:'inline-flex', alignItems:'center', gap:7, padding:'9px 16px',
              borderRadius:'11px', background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.16)',
              color:'rgba(255,255,255,0.75)', cursor:'pointer', fontSize:'0.875rem', fontWeight:500,
              marginBottom:'1.25rem', backdropFilter:'blur(12px)', transition:'all 200ms ease' }}
            onMouseEnter={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.13)'; e.currentTarget.style.transform='translateX(-3px)'; }}
            onMouseLeave={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.07)'; e.currentTarget.style.transform=''; }}>
            <ArrowLeft size={15}/> Back to Events
          </button>
          <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'clamp(1.6rem,4vw,2.4rem)',
            fontWeight:800, color:'#fff', marginBottom:'0.3rem' }}>
            Book Your{' '}
            <span style={{ background:'linear-gradient(135deg,#818cf8,#c084fc,#f472b6)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Experience
            </span>
          </h1>
          <p style={{ color:'rgba(255,255,255,0.50)', fontSize:'0.95rem' }}>Complete your booking for this amazing event</p>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr', gap:'1.5rem' }}
          className="lg:grid-cols-3-1">
          <div style={{ display:'grid', gridTemplateColumns:'minmax(0,1fr)', gap:'1.5rem' }}
            className="booking-main-grid">

            {/* Left col */}
            <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}
              className="booking-left">

              {/* Event card */}
              <div style={{ background:'rgba(255,255,255,0.06)', backdropFilter:'blur(24px)',
                border:'1px solid rgba(255,255,255,0.14)', borderRadius:'20px', overflow:'hidden',
                animation:'card-entrance 0.6s ease both' }}>
                {/* Image */}
                <div style={{ position:'relative', height:'260px', overflow:'hidden' }}>
                  {event.image ? (
                    <img src={event.image} alt={event.title}
                      style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  ) : (
                    <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center',
                      background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)' }}>
                      <Calendar size={60} style={{ color:'rgba(255,255,255,0.40)' }} />
                    </div>
                  )}
                  <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top,rgba(0,0,0,0.65) 0%,transparent 50%)' }} />
                  <div style={{ position:'absolute', top:14, right:14, padding:'6px 14px', borderRadius:'9999px',
                    backdropFilter:'blur(10px)', background:'rgba(0,0,0,0.50)',
                    border:'1px solid rgba(255,255,255,0.25)', color:'#fff', fontWeight:700, fontSize:'0.9rem' }}>
                    {fmtPrice(event.price)}
                  </div>
                </div>

                {/* Details */}
                <div style={{ padding:'1.5rem' }}>
                  <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:'1.4rem',
                    color:'#fff', marginBottom:'1.25rem' }}>{event.title}</h2>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem', marginBottom:'1.25rem' }}>
                    <InfoRow icon={Tag} color="#818cf8">{event.category}</InfoRow>
                    <InfoRow icon={Clock} color="#34d399">{showSeats?'Reserved Seating':'General Admission'}</InfoRow>
                    <InfoRow icon={Calendar} color="#60a5fa">{dt.date}<br/><span style={{color:'rgba(255,255,255,0.40)',fontSize:'0.78rem'}}>{dt.time}</span></InfoRow>
                    <InfoRow icon={MapPin} color="#f472b6">{event.location}</InfoRow>
                  </div>
                  {event.description && (
                    <div style={{ paddingTop:'1rem', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
                      <p style={{ color:'rgba(255,255,255,0.50)', fontSize:'0.875rem', lineHeight:1.65 }}>{event.description}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Seat map */}
              {showSeats && (
                <div style={{ background:'rgba(255,255,255,0.06)', backdropFilter:'blur(24px)',
                  border:'1px solid rgba(255,255,255,0.14)', borderRadius:'20px', padding:'1.5rem',
                  animation:'card-entrance 0.6s ease both 0.1s' }}>
                  <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.1rem',
                    color:'#fff', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:8 }}>
                    <Users size={18} style={{ color:'#818cf8' }} /> Select Your Seats
                  </h3>

                  {/* Legend */}
                  <div style={{ display:'flex', gap:'1.5rem', marginBottom:'1.25rem', flexWrap:'wrap' }}>
                    {[['Available','rgba(99,102,241,0.15)','rgba(99,102,241,0.35)','rgba(255,255,255,0.55)'],
                      ['Selected','linear-gradient(135deg,#6366f1,#8b5cf6)','transparent','#fff'],
                      ['Booked','rgba(255,255,255,0.05)','rgba(255,255,255,0.10)','rgba(255,255,255,0.20)']].map(([l,bg,bdr,col])=>(
                      <div key={l} style={{ display:'flex', alignItems:'center', gap:7, fontSize:'0.8rem', color:'rgba(255,255,255,0.60)' }}>
                        <div style={{ width:16, height:16, borderRadius:'4px', background:bg, border:`1px solid ${bdr}` }} />
                        {l}
                      </div>
                    ))}
                  </div>

                  {/* Stage */}
                  <div style={{ textAlign:'center', marginBottom:'1.25rem' }}>
                    <div style={{ display:'inline-block', padding:'6px 28px', borderRadius:'8px',
                      background:'linear-gradient(135deg,rgba(99,102,241,0.30),rgba(139,92,246,0.20))',
                      border:'1px solid rgba(99,102,241,0.40)', color:'#a5b4fc',
                      fontSize:'0.75rem', fontWeight:700, letterSpacing:'0.1em' }}>
                      ★ STAGE ★
                    </div>
                  </div>

                  {/* Seat grid */}
                  <div style={{ background:'rgba(0,0,0,0.25)', borderRadius:'14px', padding:'1.25rem' }}>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(10,1fr)', gap:'4px', maxWidth:'360px', margin:'0 auto' }}>
                      {Array.from({length:minSeats},(_,i)=>{
                        const n=i+1; const st=getSeatStatus(n);
                        return (
                          <button key={n} onClick={()=>handleSeatClick(n)}
                            disabled={st==='booked'||!!currentBooking}
                            onMouseEnter={()=>setHoveredSeat(n)}
                            onMouseLeave={()=>setHoveredSeat(null)}
                            title={`Seat ${n} (${st})`}
                            style={{ width:'100%', aspectRatio:'1', borderRadius:'5px', border:'1px solid',
                              fontSize:'0.58rem', fontWeight:600, cursor:st==='booked'?'not-allowed':'pointer',
                              transition:'all 180ms ease', display:'flex', alignItems:'center', justifyContent:'center',
                              background: st==='booked'?'rgba(255,255,255,0.04)':st==='selected'?'linear-gradient(135deg,#6366f1,#8b5cf6)':hoveredSeat===n?'rgba(99,102,241,0.30)':'rgba(99,102,241,0.12)',
                              borderColor: st==='booked'?'rgba(255,255,255,0.08)':st==='selected'?'rgba(139,92,246,0.70)':hoveredSeat===n?'rgba(99,102,241,0.60)':'rgba(99,102,241,0.28)',
                              color: st==='booked'?'rgba(255,255,255,0.18)':'rgba(255,255,255,0.80)',
                              transform: st==='selected'?'scale(1.15)':hoveredSeat===n&&st!=='booked'?'scale(1.10)':'scale(1)',
                              boxShadow: st==='selected'?'0 0 10px rgba(99,102,241,0.50)':'none' }}>
                            {st==='booked'?'×':n}
                          </button>
                        );
                      })}
                    </div>
                    <div style={{ marginTop:'1rem', display:'flex', justifyContent:'center', gap:'1.5rem',
                      fontSize:'0.78rem', color:'rgba(255,255,255,0.45)' }}>
                      <span>Total: {minSeats}</span>
                      <span>Booked: {effectiveBooked.length}</span>
                      <span style={{ color:'#6ee7b7' }}>Available: {minSeats-effectiveBooked.length}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating booking summary — fixed on large screens */}
      <div style={{ position:'fixed', bottom:'2rem', right:'2rem', width:'300px', zIndex:20,
        background:'rgba(13,11,46,0.95)', backdropFilter:'blur(32px)',
        border:'1px solid rgba(255,255,255,0.16)', borderRadius:'20px',
        boxShadow:'0 24px 60px rgba(0,0,0,0.60), 0 0 40px rgba(99,102,241,0.15)',
        animation:'slide-up 0.6s ease both 0.3s', overflow:'hidden' }}>
        {/* top accent bar */}
        <div style={{ height:3, background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)' }} />
        <div style={{ padding:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1rem',
            color:'#fff', marginBottom:'1rem' }}>
            <Sparkles size={14} style={{ display:'inline', marginRight:6, color:'#c084fc' }} />
            Booking Summary
          </h3>

          {currentBooking && (
            <div style={{ marginBottom:'1rem', padding:'10px 12px', borderRadius:'10px',
              background:'rgba(16,185,129,0.15)', border:'1px solid rgba(16,185,129,0.35)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:'#10b981' }} />
                <span style={{ fontWeight:700, color:'#6ee7b7', fontSize:'0.85rem' }}>Booking Confirmed!</span>
              </div>
              <span style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.55)' }}>ID: {currentBooking.id}</span>
            </div>
          )}

          <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem', marginBottom:'1rem',
            paddingBottom:'1rem', borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
            {[['Event', event.title, true], ['Date', dt.date], ['Time', dt.time],
              ['Type', showSeats?'Reserved Seating':'General Admission']].map(([l,v,truncate])=>(
              <div key={l} style={{ display:'flex', justifyContent:'space-between', gap:8 }}>
                <span style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.45)' }}>{l}</span>
                <span style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.80)', fontWeight:600,
                  textAlign:'right', maxWidth:'160px',
                  overflow: truncate?'hidden':'visible', textOverflow:'ellipsis', whiteSpace: truncate?'nowrap':'normal' }}>{v}</span>
              </div>
            ))}
            {showSeats && (
              <>
                <div style={{ display:'flex', justifyContent:'space-between' }}>
                  <span style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.45)' }}>Seats</span>
                  <span style={{ fontSize:'0.78rem', color:'#c084fc', fontWeight:600 }}>
                    {selectedSeats.length>0 ? selectedSeats.join(', ') : 'None selected'}
                  </span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between' }}>
                  <span style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.45)' }}>Qty</span>
                  <span style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.80)', fontWeight:600 }}>{selectedSeats.length} seat(s)</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between' }}>
                  <span style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.45)' }}>Per seat</span>
                  <span style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.80)', fontWeight:600 }}>{fmtPrice(event.price)}</span>
                </div>
              </>
            )}
          </div>

          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
            <span style={{ fontWeight:700, color:'#fff', fontSize:'1rem' }}>Total</span>
            <span style={{ fontWeight:800, fontSize:'1.1rem',
              background:'linear-gradient(135deg,#818cf8,#c084fc)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              {fmtPrice(total)}
            </span>
          </div>

          {!currentBooking ? (
            <button onClick={handleBooking}
              disabled={loading||(showSeats&&selectedSeats.length===0)}
              style={{ width:'100%', padding:'12px', borderRadius:'12px', border:'none', cursor:'pointer',
                background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
                color:'#fff', fontWeight:700, fontSize:'0.9rem',
                boxShadow:'0 6px 20px rgba(99,102,241,0.45)',
                opacity:(loading||(showSeats&&selectedSeats.length===0))?0.55:1,
                transition:'all 240ms ease' }}
              onMouseEnter={e=>{ if(!loading&&!(showSeats&&selectedSeats.length===0)){ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 10px 30px rgba(99,102,241,0.60)'; }}}
              onMouseLeave={e=>{ e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 6px 20px rgba(99,102,241,0.45)'; }}>
              {loading
                ? <span style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
                    <span style={{width:14,height:14,borderRadius:'50%',border:'2px solid rgba(255,255,255,0.30)',borderTopColor:'#fff',display:'inline-block',animation:'spin 0.8s linear infinite'}} />
                    Processing…
                  </span>
                : <span style={{display:'flex',alignItems:'center',justifyContent:'center',gap:6}}>
                    <DollarSign size={15}/> Confirm Booking
                  </span>}
            </button>
          ) : (
            <button onClick={() => setShowCancelModal(true)}
              style={{ width:'100%', padding:'12px', borderRadius:'12px', border:'none', cursor:'pointer',
                background:'linear-gradient(135deg,#ef4444,#dc2626)', color:'#fff',
                fontWeight:700, fontSize:'0.9rem', transition:'all 240ms ease' }}
              onMouseEnter={e=>e.currentTarget.style.transform='translateY(-1px)'}
              onMouseLeave={e=>e.currentTarget.style.transform=''}>
              <X size={14} style={{display:'inline',marginRight:5}}/> Cancel Booking
            </button>
          )}

          {!currentBooking && showSeats && selectedSeats.length===0 && (
            <p style={{ textAlign:'center', fontSize:'0.75rem', color:'rgba(255,255,255,0.35)', marginTop:'0.75rem' }}>
              Select at least one seat to continue
            </p>
          )}

          <div style={{ marginTop:'1rem', paddingTop:'1rem', borderTop:'1px solid rgba(255,255,255,0.07)' }}>
            {['Arrive 30 min early','Bring valid ID','Non-refundable tickets'].map(t=>(
              <div key={t} style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.35)', marginBottom:3 }}>• {t}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', backdropFilter:'blur(8px)',
          display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', zIndex:60 }}>
          <div style={{ width:'100%', maxWidth:'420px', background:'rgba(13,11,46,0.97)',
            backdropFilter:'blur(32px)', border:'1px solid rgba(239,68,68,0.30)',
            borderRadius:'20px', overflow:'hidden', boxShadow:'0 32px 80px rgba(0,0,0,0.65)',
            animation:'card-entrance 0.4s ease both' }}>
            <div style={{ height:3, background:'linear-gradient(135deg,#ef4444,#f97316)' }} />
            <div style={{ padding:'1.5rem' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
                <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.1rem', color:'#fff' }}>Cancel Booking</h3>
                <button onClick={() => setShowCancelModal(false)}
                  style={{ background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.14)',
                    borderRadius:'8px', padding:6, cursor:'pointer', color:'rgba(255,255,255,0.60)', display:'flex' }}>
                  <X size={15}/>
                </button>
              </div>
              <p style={{ color:'rgba(255,255,255,0.65)', fontSize:'0.9rem', marginBottom:'1.25rem' }}>
                Are you sure you want to cancel your booking for <b style={{color:'#fff'}}>{event.title}</b>?
              </p>
              <div style={{ padding:'12px', borderRadius:'12px', background:'rgba(239,68,68,0.12)',
                border:'1px solid rgba(239,68,68,0.28)', marginBottom:'1.25rem',
                fontSize:'0.8rem', color:'#fca5a5' }}>
                ⚠️ This cannot be undone. Seats will be released.
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={() => setShowCancelModal(false)}
                  style={{ flex:1, padding:'10px', borderRadius:'11px', cursor:'pointer', fontWeight:600,
                    background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.16)',
                    color:'rgba(255,255,255,0.75)', fontSize:'0.875rem' }}>
                  Keep Booking
                </button>
                <button onClick={handleCancel} disabled={cancelLoading}
                  style={{ flex:1, padding:'10px', borderRadius:'11px', cursor:'pointer', fontWeight:700,
                    background:'linear-gradient(135deg,#ef4444,#dc2626)', border:'none',
                    color:'#fff', fontSize:'0.875rem', opacity:cancelLoading?0.6:1 }}>
                  {cancelLoading?'Cancelling…':'Yes, Cancel'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes pulse-slow { 0%,100%{opacity:0.35;}50%{opacity:0.60;} }
        @keyframes card-entrance { from{opacity:0;transform:translateY(24px) scale(0.97);}to{opacity:1;transform:translateY(0) scale(1);} }
        @media(min-width:1024px){ .booking-main-grid{ grid-template-columns:1fr; } }
      `}</style>
    </div>
  );
};

export default Booking;
