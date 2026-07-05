import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar, MapPin, Tag, ArrowLeft, CheckCircle,
  Clock, Ticket, DollarSign, Download, Share2,
  Sparkles, ShieldCheck, Mail, Hash
} from 'lucide-react';

/* ─── helpers ─────────────────────────────────────────────── */
const formatDate = (dateString) => {
  const d = new Date(dateString);
  return {
    date: d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  };
};
const formatPrice = (p) => (p === 0 || p === '0') ? 'Free' : `$${parseFloat(p).toFixed(2)}`;

/* ─── tiny confetti burst (pure CSS keyframes via inline style) */
const ConfettiDot = ({ style }) => (
  <div style={{
    position: 'absolute', borderRadius: '50%', ...style,
    animation: `float ${2.5 + Math.random() * 2}s ease-out forwards`
  }} />
);

/* ─── animated check ──────────────────────────────────────── */
const AnimatedCheck = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.strokeDasharray = '100';
    el.style.strokeDashoffset = '100';
    setTimeout(() => {
      el.style.transition = 'stroke-dashoffset 0.8s cubic-bezier(0.23,1,0.32,1) 0.3s';
      el.style.strokeDashoffset = '0';
    }, 50);
  }, []);
  return (
    <svg viewBox="0 0 52 52" style={{ width: 72, height: 72 }}>
      <circle cx="26" cy="26" r="25" fill="none"
        stroke="rgba(99,102,241,0.20)" strokeWidth="2" />
      <circle cx="26" cy="26" r="25" fill="none"
        stroke="url(#cg)" strokeWidth="2.5"
        strokeDasharray="157" strokeDashoffset="157"
        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.23,1,0.32,1)', strokeLinecap: 'round' }}
        ref={useRef(null)} />
      <path ref={ref} fill="none" stroke="url(#cg)" strokeWidth="3.5"
        strokeLinecap="round" strokeLinejoin="round" d="M14 27 l9 9 l15-18" />
      <defs>
        <linearGradient id="cg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="50%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
    </svg>
  );
};

/* ─── row helper ──────────────────────────────────────────── */
const Row = ({ label, value, mono, highlight }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.07)'
  }}>
    <span style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.50)' }}>{label}</span>
    <span style={{
      fontSize: highlight ? '1.05rem' : '0.875rem',
      fontWeight: highlight ? 700 : 600,
      fontFamily: mono ? 'monospace' : 'inherit',
      color: highlight
        ? 'transparent'
        : 'rgba(255,255,255,0.90)',
      background: highlight
        ? 'linear-gradient(135deg,#6ee7b7,#34d399)'
        : 'none',
      WebkitBackgroundClip: highlight ? 'text' : 'unset',
      WebkitTextFillColor: highlight ? 'transparent' : 'unset',
    }}>{value}</span>
  </div>
);

/* ─── info row helper ─────────────────────────────────────── */
const InfoRow = ({ icon: Icon, color, title, sub }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0',
    borderBottom: '1px solid rgba(255,255,255,0.07)'
  }}>
    <div style={{
      width: 36, height: 36, borderRadius: '10px', flexShrink: 0,
      background: `linear-gradient(135deg,${color[0]},${color[1]})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: `0 4px 16px ${color[0]}55`
    }}>
      <Icon size={16} color="#fff" />
    </div>
    <div>
      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'rgba(255,255,255,0.90)' }}>{title}</div>
      {sub && <div style={{ fontSize: '0.775rem', color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>{sub}</div>}
    </div>
  </div>
);

/* ─── glass panel ─────────────────────────────────────────── */
const Panel = ({ children, style = {} }) => (
  <div style={{
    background: 'rgba(255,255,255,0.06)',
    backdropFilter: 'blur(24px) saturate(180%)',
    WebkitBackdropFilter: 'blur(24px) saturate(180%)',
    border: '1px solid rgba(255,255,255,0.13)',
    borderRadius: '20px',
    padding: '1.75rem',
    boxShadow: '0 8px 40px rgba(0,0,0,0.40), 0 1px 0 rgba(255,255,255,0.07) inset',
    position: 'relative',
    overflow: 'hidden',
    ...style
  }}>
    {/* shimmer */}
    <div style={{
      position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none',
      background: 'linear-gradient(135deg,rgba(255,255,255,0.10) 0%,rgba(255,255,255,0.03) 40%,transparent 100%)'
    }} />
    <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
  </div>
);

const PaymentDetails = () => {
  return (
    <div style={{ padding: '2rem', color: '#fff' }}>
      <Panel>
        <h2>Payment Details</h2>
        <Row label="Amount" value="$20.00" highlight />
        <Row label="Date" value="July 5, 2026" />
        <InfoRow icon={DollarSign} color={['#34d399', '#10b981']} title="Paid" sub="Transaction successful" />
        <AnimatedCheck />
      </Panel>
    </div>
  );
};

export default PaymentDetails;
