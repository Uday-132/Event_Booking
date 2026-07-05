import React, { useState, useEffect } from 'react';
import { ArrowLeft, User, Mail, Calendar, Shield, Edit2, Save, X, Camera, LogOut, Sparkles } from 'lucide-react';
import axios from 'axios';

const getCookie = (n) => { const v=`; ${document.cookie}`; const p=v.split(`; ${n}=`); if(p.length===2) return p.pop().split(';').shift(); return null; };

const InfoBlock = ({ icon:Icon, label, value, color='#818cf8' }) => (
  <div>
    <div style={{ fontSize:'0.75rem', fontWeight:600, color:'rgba(255,255,255,0.45)',
      letterSpacing:'0.05em', marginBottom:6 }}>{label}</div>
    <div style={{ display:'flex', alignItems:'center', gap:10, padding:'11px 14px',
      borderRadius:'12px', background:'rgba(255,255,255,0.05)',
      border:'1px solid rgba(255,255,255,0.10)' }}>
      <Icon size={15} style={{ color, flexShrink:0 }} />
      <span style={{ color:'rgba(255,255,255,0.85)', fontSize:'0.9rem', fontWeight:500 }}>{value}</span>
    </div>
  </div>
);

const GInput = ({ icon:Icon, type='text', value, onChange, placeholder, required }) => (
  <div style={{ position:'relative' }}>
    <Icon size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)',
      color:'rgba(255,255,255,0.35)', pointerEvents:'none', zIndex:1 }} />
    <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
      style={{ width:'100%', padding:'11px 12px 11px 38px', borderRadius:'11px',
        background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)',
        color:'rgba(255,255,255,0.90)', fontSize:'0.875rem', outline:'none',
        fontFamily:"'Inter',sans-serif", transition:'border-color 240ms ease, box-shadow 240ms ease' }}
      onFocus={e=>{ e.target.style.borderColor='#6366f1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,0.18)'; e.target.style.background='rgba(99,102,241,0.08)'; }}
      onBlur={e=>{ e.target.style.borderColor='rgba(255,255,255,0.14)'; e.target.style.boxShadow='none'; e.target.style.background='rgba(255,255,255,0.06)'; }} />
  </div>
);

const Profile = ({ onBack = () => {} }) => {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [editData, setEditData] = useState({ name:'', email:'' });

  useEffect(() => {
    const uc = getCookie('user');
    if (uc) { try { const u=JSON.parse(uc); setUser(u); setEditData({ name:u.name||'', email:u.email||'' }); } catch {} }
  }, []);

  const showMsg = (msg, type) => { setMessage(msg); setMessageType(type); setTimeout(()=>{ setMessage(''); setMessageType(''); },3000); };

  const handleUpdate = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const updated = { ...user, name:editData.name, email:editData.email };
      document.cookie = `user=${JSON.stringify(updated)}; path=/; max-age=${24*60*60}`;
      setUser(updated); setIsEditing(false);
      showMsg('Profile updated!','success');
    } catch { showMsg('Failed to update profile','error'); }
    finally { setLoading(false); }
  };

  const handleLogout = () => {
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    showMsg('Logged out','success');
    setTimeout(() => onBack(), 1000);
  };

  const fmtDate = (d) => { if(!d) return 'Not available'; return new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}); };

  if (!user) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'linear-gradient(145deg,#050816 0%,#0d0b2e 50%,#0a1628 100%)' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ width:44,height:44,borderRadius:'50%',border:'3px solid rgba(99,102,241,0.25)',borderTopColor:'#6366f1',
          animation:'spin 0.8s linear infinite',margin:'0 auto 1rem' }} />
        <p style={{ color:'rgba(255,255,255,0.55)' }}>Loading profile…</p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', padding:'1.5rem', fontFamily:"'Inter',sans-serif",
      background:'linear-gradient(145deg,#050816 0%,#0d0b2e 50%,#0a1628 100%)', position:'relative' }}>

      {/* Orbs */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', overflow:'hidden', zIndex:0 }}>
        <div style={{ position:'absolute', top:'-10%', right:'-8%', width:'420px', height:'420px', borderRadius:'50%',
          background:'radial-gradient(circle,rgba(99,102,241,0.22) 0%,transparent 70%)', filter:'blur(80px)',
          animation:'pulse-slow 10s ease-in-out infinite' }} />
        <div style={{ position:'absolute', bottom:'-10%', left:'-8%', width:'380px', height:'380px', borderRadius:'50%',
          background:'radial-gradient(circle,rgba(139,92,246,0.18) 0%,transparent 70%)', filter:'blur(80px)',
          animation:'pulse-slow 12s ease-in-out infinite 3s' }} />
      </div>

      <div style={{ maxWidth:'1000px', margin:'0 auto', position:'relative', zIndex:1 }}>
        {/* Header */}
        <div style={{ marginBottom:'2rem', animation:'slide-up 0.5s ease both' }}>
          <button onClick={onBack}
            style={{ display:'inline-flex', alignItems:'center', gap:7, padding:'9px 16px',
              borderRadius:'11px', background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.16)',
              color:'rgba(255,255,255,0.75)', cursor:'pointer', fontSize:'0.875rem',
              marginBottom:'1.25rem', backdropFilter:'blur(12px)', transition:'all 200ms ease' }}
            onMouseEnter={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.13)'; e.currentTarget.style.transform='translateX(-3px)'; }}
            onMouseLeave={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.07)'; e.currentTarget.style.transform=''; }}>
            <ArrowLeft size={15}/> Back to Dashboard
          </button>
          <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'clamp(1.8rem,4vw,2.4rem)',
            fontWeight:800, color:'#fff', marginBottom:'0.3rem' }}>
            My{' '}
            <span style={{ background:'linear-gradient(135deg,#818cf8,#c084fc,#f472b6)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Profile
            </span>
          </h1>
          <p style={{ color:'rgba(255,255,255,0.50)', fontSize:'0.95rem' }}>Manage your account information</p>
        </div>

        {/* Message */}
        {message && (
          <div style={{ marginBottom:'1.5rem', padding:'12px 16px', borderRadius:'13px', textAlign:'center',
            fontSize:'0.875rem', fontWeight:500, animation:'slide-up 0.3s ease both',
            background: messageType==='success'?'rgba(16,185,129,0.18)':'rgba(239,68,68,0.18)',
            border:`1px solid ${messageType==='success'?'rgba(16,185,129,0.40)':'rgba(239,68,68,0.40)'}`,
            color: messageType==='success'?'#6ee7b7':'#fca5a5' }}>
            {messageType==='success'?'✓ ':'✗ '}{message}
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:'1.5rem' }}
          className="profile-grid">

          {/* Left — avatar card */}
          <div style={{ animation:'card-entrance 0.6s ease both' }}>
            <div style={{ background:'rgba(255,255,255,0.06)', backdropFilter:'blur(24px)',
              border:'1px solid rgba(255,255,255,0.14)', borderRadius:'20px', padding:'1.75rem',
              textAlign:'center', position:'relative', overflow:'hidden' }}>
              {/* Shimmer */}
              <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg,rgba(255,255,255,0.08) 0%,transparent 60%)', pointerEvents:'none' }} />
              {/* Top gradient bar */}
              <div style={{ position:'absolute', top:0, left:0, right:0, height:80,
                background:'linear-gradient(180deg,rgba(99,102,241,0.30) 0%,transparent 100%)' }} />

              {/* Avatar */}
              <div style={{ position:'relative', display:'inline-block', marginBottom:'1.25rem', marginTop:'0.5rem' }}>
                <div style={{ width:80, height:80, borderRadius:'50%', margin:'0 auto',
                  background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  color:'#fff', fontWeight:800, fontSize:'1.75rem',
                  boxShadow:'0 0 30px rgba(99,102,241,0.55), 0 8px 24px rgba(0,0,0,0.40)' }}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div style={{ position:'absolute', bottom:0, right:0, width:26, height:26, borderRadius:'50%',
                  background:'rgba(255,255,255,0.12)', backdropFilter:'blur(8px)',
                  border:'2px solid rgba(255,255,255,0.25)', display:'flex', alignItems:'center',
                  justifyContent:'center', cursor:'pointer' }}>
                  <Camera size={12} style={{ color:'rgba(255,255,255,0.70)' }} />
                </div>
              </div>

              <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.1rem',
                color:'#fff', marginBottom:'0.3rem', position:'relative' }}>{user.name}</h2>
              <p style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.50)', marginBottom:'1rem', position:'relative' }}>{user.email}</p>

              {/* Role badge */}
              <div style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'4px 14px',
                borderRadius:'9999px', marginBottom:'1.5rem', position:'relative',
                background: user.role==='admin' ? 'rgba(139,92,246,0.25)' : 'rgba(99,102,241,0.22)',
                border: `1px solid ${user.role==='admin'?'rgba(139,92,246,0.45)':'rgba(99,102,241,0.40)'}`,
                color: user.role==='admin'?'#c4b5fd':'#a5b4fc', fontSize:'0.75rem', fontWeight:700 }}>
                <Shield size={12}/> {user.role==='admin'?'Administrator':'Member'}
              </div>

              {/* Actions */}
              <div style={{ display:'flex', flexDirection:'column', gap:8, position:'relative' }}>
                <button onClick={() => setIsEditing(!isEditing)}
                  style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:7,
                    padding:'10px', borderRadius:'11px', border:'none', cursor:'pointer',
                    background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                    color:'#fff', fontWeight:600, fontSize:'0.875rem',
                    boxShadow:'0 4px 16px rgba(99,102,241,0.35)', transition:'all 220ms ease' }}
                  onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-1px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(99,102,241,0.50)'; }}
                  onMouseLeave={e=>{ e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 4px 16px rgba(99,102,241,0.35)'; }}>
                  <Edit2 size={14}/> {isEditing?'Cancel Edit':'Edit Profile'}
                </button>
                <button onClick={handleLogout}
                  style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:7,
                    padding:'10px', borderRadius:'11px', border:'1px solid rgba(239,68,68,0.30)',
                    background:'rgba(239,68,68,0.12)', cursor:'pointer',
                    color:'#fca5a5', fontWeight:600, fontSize:'0.875rem', transition:'all 220ms ease' }}
                  onMouseEnter={e=>{ e.currentTarget.style.background='rgba(239,68,68,0.22)'; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background='rgba(239,68,68,0.12)'; }}>
                  <LogOut size={14}/> Logout
                </button>
              </div>
            </div>
          </div>

          {/* Right — details */}
          <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem', animation:'card-entrance 0.6s ease both 0.1s' }}>
            {/* Account info */}
            <div style={{ background:'rgba(255,255,255,0.06)', backdropFilter:'blur(24px)',
              border:'1px solid rgba(255,255,255,0.14)', borderRadius:'20px', padding:'1.75rem', position:'relative', overflow:'hidden' }}>
              <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg,rgba(255,255,255,0.06) 0%,transparent 60%)', pointerEvents:'none' }} />
              <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.1rem',
                color:'#fff', marginBottom:'1.5rem', position:'relative',
                display:'flex', alignItems:'center', gap:8 }}>
                <Sparkles size={16} style={{ color:'#c084fc' }} />
                Account Information
              </h3>

              {isEditing ? (
                <form onSubmit={handleUpdate} style={{ display:'flex', flexDirection:'column', gap:'1rem', position:'relative' }}>
                  <div>
                    <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600,
                      color:'rgba(255,255,255,0.50)', marginBottom:6 }}>Full Name</label>
                    <GInput icon={User} value={editData.name} onChange={e=>setEditData({...editData,name:e.target.value})} placeholder="Your full name" required />
                  </div>
                  <div>
                    <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600,
                      color:'rgba(255,255,255,0.50)', marginBottom:6 }}>Email Address</label>
                    <GInput icon={Mail} type="email" value={editData.email} onChange={e=>setEditData({...editData,email:e.target.value})} placeholder="you@example.com" required />
                  </div>
                  <div style={{ display:'flex', gap:10, paddingTop:'0.5rem' }}>
                    <button type="button" onClick={()=>setIsEditing(false)}
                      style={{ flex:1, padding:'11px', borderRadius:'11px', cursor:'pointer',
                        background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.16)',
                        color:'rgba(255,255,255,0.75)', fontWeight:600, fontSize:'0.875rem' }}>
                      Cancel
                    </button>
                    <button type="submit" disabled={loading}
                      style={{ flex:1, padding:'11px', borderRadius:'11px', cursor:'pointer', border:'none',
                        background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'#fff',
                        fontWeight:700, fontSize:'0.875rem',
                        boxShadow:'0 4px 16px rgba(99,102,241,0.35)', opacity:loading?0.6:1,
                        display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
                      {loading?<><span style={{width:14,height:14,borderRadius:'50%',border:'2px solid rgba(255,255,255,0.30)',borderTopColor:'#fff',display:'inline-block',animation:'spin 0.8s linear infinite'}}/>Saving…</>:<><Save size={14}/>Save Changes</>}
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', position:'relative' }}>
                  <InfoBlock icon={User}     label="Full Name"     value={user.name}           color="#818cf8" />
                  <InfoBlock icon={Mail}     label="Email Address" value={user.email}           color="#60a5fa" />
                  <InfoBlock icon={Shield}   label="Account Type"  value={user.role==='admin'?'Administrator':'Member'} color="#c084fc" />
                  <InfoBlock icon={Calendar} label="Member Since"  value={fmtDate(user.createdAt)} color="#34d399" />
                  <div style={{ gridColumn:'1/-1' }}>
                    <div style={{ fontSize:'0.75rem', fontWeight:600, color:'rgba(255,255,255,0.45)', letterSpacing:'0.05em', marginBottom:6 }}>User ID</div>
                    <div style={{ padding:'11px 14px', borderRadius:'12px', background:'rgba(255,255,255,0.05)',
                      border:'1px solid rgba(255,255,255,0.10)', fontFamily:'monospace',
                      fontSize:'0.8rem', color:'rgba(255,255,255,0.55)', letterSpacing:'0.05em' }}>
                      {user.id}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Activity stats */}
            <div style={{ background:'rgba(255,255,255,0.06)', backdropFilter:'blur(24px)',
              border:'1px solid rgba(255,255,255,0.14)', borderRadius:'20px', padding:'1.75rem', position:'relative', overflow:'hidden' }}>
              <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg,rgba(255,255,255,0.06) 0%,transparent 60%)', pointerEvents:'none' }} />
              <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.1rem',
                color:'#fff', marginBottom:'1.5rem', position:'relative' }}>Activity Overview</h3>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', position:'relative' }}>
                {[['0','Events Booked','rgba(99,102,241,0.22)','rgba(99,102,241,0.40)','#a5b4fc'],
                  ['0','Tickets',       'rgba(16,185,129,0.18)','rgba(16,185,129,0.35)','#6ee7b7'],
                  [user.role==='admin'?'Admin':'Member','Status','rgba(139,92,246,0.20)','rgba(139,92,246,0.38)','#c4b5fd']].map(([v,l,bg,bdr,col])=>(
                  <div key={l} style={{ textAlign:'center', padding:'1.25rem 0.75rem',
                    borderRadius:'14px', background:bg, border:`1px solid ${bdr}` }}>
                    <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.5rem',
                      fontWeight:800, color:col, marginBottom:4 }}>{v}</div>
                    <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.50)' }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes pulse-slow { 0%,100%{opacity:0.35;}50%{opacity:0.60;} }
        @keyframes slide-up { from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);} }
        @keyframes card-entrance { from{opacity:0;transform:translateY(24px) scale(0.97);}to{opacity:1;transform:translateY(0) scale(1);} }
        @media(max-width:768px){ .profile-grid{ grid-template-columns:1fr!important; } }
      `}</style>
    </div>
  );
};

export default Profile;
