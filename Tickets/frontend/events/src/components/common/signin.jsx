import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Mail, Lock, User, Eye, EyeOff, ArrowLeft, Sparkles, Shield } from 'lucide-react';
import axios from 'axios';

const GlassInput = ({ icon: Icon, type, name, value, onChange, placeholder, required, rightEl }) => (
  <div style={{ position:'relative' }}>
    <Icon size={16} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)',
      color:'rgba(255,255,255,0.35)', pointerEvents:'none', zIndex:1 }} />
    <input type={type} name={name} value={value} onChange={onChange}
      placeholder={placeholder} required={required} autoComplete="off"
      style={{ width:'100%', padding:'13px 14px 13px 42px', borderRadius:'12px',
        background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)',
        color:'rgba(255,255,255,0.92)', fontSize:'0.9rem', outline:'none',
        fontFamily:"'Inter',sans-serif", paddingRight: rightEl ? '44px' : '14px',
        transition:'border-color 240ms ease, box-shadow 240ms ease, background 240ms ease' }}
      onFocus={e => { e.target.style.borderColor='#6366f1'; e.target.style.background='rgba(99,102,241,0.10)'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,0.18)'; }}
      onBlur={e => { e.target.style.borderColor='rgba(255,255,255,0.14)'; e.target.style.background='rgba(255,255,255,0.06)'; e.target.style.boxShadow='none'; }}
    />
    {rightEl && <div style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)' }}>{rightEl}</div>}
  </div>
);

const Label = ({ children }) => (
  <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'rgba(255,255,255,0.65)',
    marginBottom:'6px', letterSpacing:'0.03em' }}>{children}</label>
);

const SignIn = () => {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [formData, setFormData] = useState({ email:'', password:'', name:'', confirmPassword:'', role:'user' });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (message) { setMessage(''); setMessageType(''); }
  };

  const setCookie = (name, value, days) => {
    const expire = new Date(Date.now() + days * 86400000).toUTCString();
    document.cookie = `${name}=${value}; expires=${expire}; path=/`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(''); setMessageType('');
    try {
      if (isSignUp) {
        if (formData.password !== formData.confirmPassword) { setMessage('Passwords do not match'); setMessageType('error'); setLoading(false); return; }
        if (formData.password.length < 6) { setMessage('Password must be at least 6 characters'); setMessageType('error'); setLoading(false); return; }
        const res = await axios.post('http://localhost:8060/api/auth/register', { name:formData.name, email:formData.email, password:formData.password, role:formData.role });
        if (res.data.token) {
          setCookie('token', res.data.token, 1);
          setCookie('user', JSON.stringify({ id:res.data.id, name:res.data.name, email:res.data.email, role:res.data.role }), 1);
          setMessage('Account created!'); setMessageType('success');
          setTimeout(() => navigate('/'), 1500);
        }
      } else {
        const res = await axios.post('http://localhost:8060/api/auth/login', { email:formData.email, password:formData.password });
        if (res.data.token) {
          setCookie('token', res.data.token, 1);
          setCookie('user', JSON.stringify({ id:res.data.id, name:res.data.name, email:res.data.email, role:res.data.role }), 1);
          setMessage('Welcome back!'); setMessageType('success');
          setTimeout(() => navigate('/'), 1500);
        }
      }
    } catch (err) {
      setMessage(err.response?.data?.message || (isSignUp ? 'Registration failed.' : 'Invalid credentials.'));
      setMessageType('error');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      padding:'1rem', fontFamily:"'Inter',sans-serif", position:'relative', overflow:'hidden',
      background:'linear-gradient(145deg,#050816 0%,#0d0b2e 50%,#0a1628 100%)' }}>

      {/* Orbs */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', overflow:'hidden', zIndex:0 }}>
        <div style={{ position:'absolute', top:'-15%', right:'-10%', width:'480px', height:'480px',
          borderRadius:'50%', background:'radial-gradient(circle,rgba(99,102,241,0.28) 0%,transparent 70%)',
          filter:'blur(80px)', animation:'pulse-slow 8s ease-in-out infinite' }} />
        <div style={{ position:'absolute', bottom:'-15%', left:'-10%', width:'440px', height:'440px',
          borderRadius:'50%', background:'radial-gradient(circle,rgba(139,92,246,0.22) 0%,transparent 70%)',
          filter:'blur(80px)', animation:'pulse-slow 10s ease-in-out infinite 2s' }} />
        <div style={{ position:'absolute', top:'50%', left:'50%', width:'300px', height:'300px',
          borderRadius:'50%', transform:'translate(-50%,-50%)',
          background:'radial-gradient(circle,rgba(236,72,153,0.14) 0%,transparent 70%)',
          filter:'blur(60px)', animation:'pulse-slow 12s ease-in-out infinite 4s' }} />
      </div>

      {/* Back button */}
      <button onClick={() => navigate('/')}
        style={{ position:'fixed', top:24, left:24, zIndex:50, display:'flex', alignItems:'center',
          gap:8, padding:'9px 16px', borderRadius:'12px',
          background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.18)',
          color:'rgba(255,255,255,0.80)', cursor:'pointer', fontSize:'0.85rem', fontWeight:500,
          backdropFilter:'blur(12px)', transition:'all 220ms ease' }}
        onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.15)'; e.currentTarget.style.transform='translateX(-2px)'; }}
        onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.08)'; e.currentTarget.style.transform=''; }}>
        <ArrowLeft size={15} /> Back
      </button>

      {/* Card */}
      <div style={{ width:'100%', maxWidth:'440px', position:'relative', zIndex:10,
        animation:'card-entrance 0.7s cubic-bezier(0.23,1,0.32,1) both' }}>
        <div style={{ background:'rgba(255,255,255,0.07)', backdropFilter:'blur(32px) saturate(180%)',
          WebkitBackdropFilter:'blur(32px) saturate(180%)',
          border:'1px solid rgba(255,255,255,0.16)', borderRadius:'24px',
          overflow:'hidden', boxShadow:'0 32px 80px rgba(0,0,0,0.55), 0 0 60px rgba(99,102,241,0.14)' }}>

          {/* Header gradient */}
          <div style={{ padding:'2rem 2rem 1.5rem', position:'relative', overflow:'hidden',
            background:'linear-gradient(135deg,rgba(99,102,241,0.35) 0%,rgba(139,92,246,0.30) 50%,rgba(236,72,153,0.25) 100%)' }}>
            <div style={{ position:'absolute', inset:0,
              background:'linear-gradient(135deg,rgba(255,255,255,0.14) 0%,rgba(255,255,255,0.03) 60%,transparent 100%)',
              pointerEvents:'none' }} />
            <div style={{ position:'relative', textAlign:'center' }}>
              <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center',
                width:52, height:52, borderRadius:'16px', marginBottom:'1rem',
                background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
                boxShadow:'0 8px 32px rgba(99,102,241,0.55)' }}>
                <Calendar size={24} color="#fff" />
              </div>
              <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.6rem', fontWeight:800,
                color:'#fff', marginBottom:'0.4rem' }}>
                {isSignUp ? 'Join EventHub' : 'Welcome Back'}
              </h2>
              <p style={{ color:'rgba(255,255,255,0.65)', fontSize:'0.875rem' }}>
                {isSignUp ? 'Create your account to get started' : 'Sign in to access your account'}
              </p>
            </div>
          </div>

          {/* Form */}
          <div style={{ padding:'1.75rem 2rem 2rem' }}>
            {/* Message */}
            {message && (
              <div style={{ marginBottom:'1.25rem', padding:'12px 16px', borderRadius:'12px',
                textAlign:'center', fontSize:'0.875rem', fontWeight:500,
                background: messageType === 'success' ? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.18)',
                border: `1px solid ${messageType === 'success' ? 'rgba(16,185,129,0.40)' : 'rgba(239,68,68,0.40)'}`,
                color: messageType === 'success' ? '#6ee7b7' : '#fca5a5',
                animation:'slide-up 0.3s ease both' }}>
                {messageType === 'success' ? '✓ ' : '✗ '}{message}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
              {isSignUp && (
                <div>
                  <Label>Full Name</Label>
                  <GlassInput icon={User} type="text" name="name" value={formData.name}
                    onChange={handleInputChange} placeholder="Your full name" required />
                </div>
              )}
              <div>
                <Label>Email Address</Label>
                <GlassInput icon={Mail} type="email" name="email" value={formData.email}
                  onChange={handleInputChange} placeholder="you@example.com" required />
              </div>
              <div>
                <Label>Password</Label>
                <GlassInput icon={Lock}
                  type={showPassword ? 'text' : 'password'} name="password"
                  value={formData.password} onChange={handleInputChange}
                  placeholder="••••••••" required
                  rightEl={
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      style={{ background:'none', border:'none', cursor:'pointer',
                        color:'rgba(255,255,255,0.40)', display:'flex', padding:0 }}
                      onMouseEnter={e => e.currentTarget.style.color='rgba(255,255,255,0.75)'}
                      onMouseLeave={e => e.currentTarget.style.color='rgba(255,255,255,0.40)'}>
                      {showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  } />
              </div>
              {isSignUp && (
                <>
                  <div>
                    <Label>Confirm Password</Label>
                    <GlassInput icon={Lock} type="password" name="confirmPassword"
                      value={formData.confirmPassword} onChange={handleInputChange}
                      placeholder="Repeat password" required />
                  </div>
                  <div>
                    <Label>Account Role</Label>
                    <div style={{ position:'relative' }}>
                      <Shield size={16} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)',
                        color:'rgba(255,255,255,0.35)', pointerEvents:'none', zIndex:1 }} />
                      <select name="role" value={formData.role} onChange={handleInputChange}
                        style={{ width:'100%', padding:'13px 14px 13px 42px', borderRadius:'12px',
                          background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)',
                          color:'rgba(255,255,255,0.92)', fontSize:'0.9rem', outline:'none', cursor:'pointer' }}>
                        <option value="user"  style={{ background:'#1e1b4b' }}>User</option>
                        <option value="admin" style={{ background:'#1e1b4b' }}>Admin</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <button type="submit" disabled={loading}
                style={{ marginTop:'0.5rem', width:'100%', padding:'14px', borderRadius:'13px',
                  background: loading ? 'rgba(99,102,241,0.50)' : 'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
                  color:'#fff', fontWeight:700, fontSize:'0.95rem', cursor: loading ? 'not-allowed' : 'pointer',
                  border:'none', boxShadow: loading ? 'none' : '0 6px 24px rgba(99,102,241,0.45)',
                  transition:'all 280ms ease' }}
                onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 12px 36px rgba(99,102,241,0.60)'; }}}
                onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow= loading ? 'none' : '0 6px 24px rgba(99,102,241,0.45)'; }}>
                {loading
                  ? <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
                      <span style={{ width:16, height:16, borderRadius:'50%', border:'2px solid rgba(255,255,255,0.30)',
                        borderTopColor:'#fff', display:'inline-block', animation:'spin 0.8s linear infinite' }} />
                      {isSignUp ? 'Creating Account…' : 'Signing In…'}
                    </span>
                  : isSignUp ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            {/* Divider */}
            <div style={{ display:'flex', alignItems:'center', gap:12, margin:'1.5rem 0' }}>
              <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.10)' }} />
              <span style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.35)' }}>or continue with</span>
              <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.10)' }} />
            </div>

            {/* Social buttons */}
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {['Google','Facebook'].map((s,i) => (
                <button key={s}
                  style={{ width:'100%', padding:'12px', borderRadius:'12px',
                    background: i===1 ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.07)',
                    border: `1px solid ${i===1 ? 'rgba(59,130,246,0.35)' : 'rgba(255,255,255,0.14)'}`,
                    color:'rgba(255,255,255,0.80)', fontWeight:500, fontSize:'0.875rem',
                    cursor:'pointer', transition:'all 220ms ease' }}
                  onMouseEnter={e => { e.currentTarget.style.background=i===1?'rgba(59,130,246,0.28)':'rgba(255,255,255,0.13)'; e.currentTarget.style.transform='translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background=i===1?'rgba(59,130,246,0.15)':'rgba(255,255,255,0.07)'; e.currentTarget.style.transform=''; }}>
                  Continue with {s}
                </button>
              ))}
            </div>

            {/* Toggle */}
            <p style={{ textAlign:'center', marginTop:'1.5rem', fontSize:'0.875rem', color:'rgba(255,255,255,0.50)' }}>
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button onClick={() => { setIsSignUp(!isSignUp); setMessage(''); setFormData({ email:'', password:'', name:'', confirmPassword:'', role:'user' }); }}
                style={{ background:'none', border:'none', cursor:'pointer', fontWeight:700, fontSize:'0.875rem',
                  background:'linear-gradient(135deg,#818cf8,#c084fc)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>

        {/* Subtle glow ring */}
        <div style={{ position:'absolute', inset:'-2px', borderRadius:'26px', zIndex:-1,
          background:'linear-gradient(135deg,rgba(99,102,241,0.40),rgba(139,92,246,0.30),rgba(236,72,153,0.25))',
          filter:'blur(20px)', opacity:0.6 }} />
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default SignIn;
