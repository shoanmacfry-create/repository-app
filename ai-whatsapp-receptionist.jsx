/**
 * AI WhatsApp Receptionist - SaaS MVP
 * Full app: Landing Page + Dashboard + Chat Inbox + Analytics + Settings
 * Design: Refined dark SaaS — deep navy/slate, electric green accent, editorial typography
 */

import { useState, useEffect, useRef } from "react";

// ─── DUMMY DATA ───────────────────────────────────────────────────────────────
const DUMMY_MESSAGES = [
  { id: 1, contact: "Sarah Johnson", phone: "+1 555-0192", avatar: "SJ", time: "09:42", preview: "Hi, I'd like to book an appointment for next Tuesday...", unread: 3, status: "ai_replied", tag: "booking" },
  { id: 2, contact: "Malik Osei", phone: "+1 555-0174", avatar: "MO", time: "09:15", preview: "What are your opening hours on weekends?", unread: 0, status: "resolved", tag: "faq" },
  { id: 3, contact: "Elena Vasquez", phone: "+1 555-0238", avatar: "EV", time: "08:57", preview: "Can I reschedule my 3pm slot to tomorrow?", unread: 1, status: "pending", tag: "booking" },
  { id: 4, contact: "James Park", phone: "+1 555-0301", avatar: "JP", time: "08:30", preview: "Do you accept walk-ins? I'm nearby right now.", unread: 0, status: "ai_replied", tag: "faq" },
  { id: 5, contact: "Priya Nair", phone: "+1 555-0415", avatar: "PN", time: "Yesterday", preview: "Thank you! See you on Thursday at 10am 🙏", unread: 0, status: "resolved", tag: "confirmed" },
  { id: 6, contact: "Tom Brewster", phone: "+1 555-0522", avatar: "TB", time: "Yesterday", preview: "What's the cancellation policy?", unread: 0, status: "resolved", tag: "faq" },
];

const DUMMY_CHAT = [
  { id: 1, role: "customer", text: "Hi, I'd like to book an appointment for next Tuesday if possible?", time: "09:38" },
  { id: 2, role: "ai", text: "Hello Sarah! I'd be happy to help you book an appointment 😊 We have the following slots available next Tuesday:\n• 10:00 AM\n• 1:30 PM\n• 3:00 PM\nWhich works best for you?", time: "09:38" },
  { id: 3, role: "customer", text: "The 10am slot please!", time: "09:40" },
  { id: 4, role: "ai", text: "Perfect! I've reserved 10:00 AM on Tuesday, June 3rd for you. Can I get your full name and any specific requirements for the appointment?", time: "09:40" },
  { id: 5, role: "customer", text: "Sarah Johnson. No special requirements, just a regular checkup.", time: "09:42" },
  { id: 6, role: "ai", text: "All confirmed, Sarah! ✅\n📅 Tuesday, June 3rd at 10:00 AM\n👤 Sarah Johnson\n📍 Reminder will be sent 24h before\nIs there anything else I can help you with?", time: "09:42" },
];

const ANALYTICS = {
  totalMessages: 1284,
  aiReplied: 1102,
  bookings: 347,
  responseTime: "1.2s",
  satisfaction: 94,
  growth: [42, 58, 65, 73, 89, 102, 118, 127, 134, 141, 158, 167],
  monthLabels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
};

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #080c14;
    --bg2: #0d1220;
    --bg3: #111827;
    --surface: #141d2e;
    --surface2: #1a2540;
    --border: #1e2d47;
    --border2: #253555;
    --accent: #00e57a;
    --accent2: #00b861;
    --accent-glow: rgba(0,229,122,0.15);
    --accent-dim: rgba(0,229,122,0.08);
    --blue: #3b82f6;
    --blue-dim: rgba(59,130,246,0.12);
    --orange: #f59e0b;
    --red: #ef4444;
    --text: #f0f4ff;
    --text2: #8899bb;
    --text3: #4a5c7a;
    --radius: 12px;
    --radius-lg: 20px;
    --shadow: 0 4px 24px rgba(0,0,0,0.4);
    --font-head: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-body);
    font-size: 14px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }

  /* ── SCROLLBAR ── */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 99px; }

  /* ── LANDING ── */
  .landing { background: var(--bg); min-height: 100vh; }

  .nav {
    display: flex; align-items: center; justify-content: space-between;
    padding: 20px 48px;
    border-bottom: 1px solid var(--border);
    backdrop-filter: blur(12px);
    background: rgba(8,12,20,0.8);
    position: sticky; top: 0; z-index: 100;
  }
  .nav-logo {
    display: flex; align-items: center; gap: 10px;
    font-family: var(--font-head); font-weight: 700; font-size: 18px;
  }
  .logo-icon {
    width: 36px; height: 36px; border-radius: 10px;
    background: var(--accent);
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }
  .nav-links { display: flex; gap: 32px; align-items: center; }
  .nav-link { color: var(--text2); text-decoration: none; font-size: 14px; font-weight: 500; transition: color 0.2s; cursor: pointer; }
  .nav-link:hover { color: var(--text); }
  .nav-cta {
    background: var(--accent); color: #000;
    border: none; padding: 10px 20px; border-radius: 8px;
    font-family: var(--font-body); font-weight: 600; font-size: 14px;
    cursor: pointer; transition: all 0.2s;
  }
  .nav-cta:hover { background: var(--accent2); transform: translateY(-1px); box-shadow: 0 4px 20px var(--accent-glow); }

  .hero {
    text-align: center;
    padding: 100px 24px 80px;
    max-width: 860px; margin: 0 auto;
    position: relative;
  }
  .hero-badge {
    display: inline-flex; align-items: center; gap: 8px;
    background: var(--accent-dim); border: 1px solid rgba(0,229,122,0.2);
    color: var(--accent); padding: 6px 16px; border-radius: 99px;
    font-size: 12px; font-weight: 600; letter-spacing: 0.5px;
    margin-bottom: 28px; text-transform: uppercase;
  }
  .hero h1 {
    font-family: var(--font-head);
    font-size: clamp(36px, 6vw, 72px);
    font-weight: 800; line-height: 1.05;
    letter-spacing: -2px; margin-bottom: 24px;
    background: linear-gradient(135deg, #f0f4ff 0%, #8899bb 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .hero h1 span {
    background: linear-gradient(135deg, var(--accent), #00ffe0);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .hero p {
    font-size: 18px; color: var(--text2); max-width: 520px;
    margin: 0 auto 40px; line-height: 1.7;
  }
  .hero-ctas { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
  .btn-primary {
    background: var(--accent); color: #000;
    border: none; padding: 14px 28px; border-radius: var(--radius);
    font-family: var(--font-body); font-weight: 700; font-size: 15px;
    cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 8px;
  }
  .btn-primary:hover { background: #00ff88; transform: translateY(-2px); box-shadow: 0 8px 32px var(--accent-glow); }
  .btn-secondary {
    background: transparent; color: var(--text);
    border: 1px solid var(--border2); padding: 14px 28px; border-radius: var(--radius);
    font-family: var(--font-body); font-weight: 600; font-size: 15px;
    cursor: pointer; transition: all 0.2s;
  }
  .btn-secondary:hover { border-color: var(--text3); background: var(--surface); }

  .hero-visual {
    margin: 64px auto 0;
    max-width: 900px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
    box-shadow: 0 40px 100px rgba(0,0,0,0.6), 0 0 0 1px var(--border);
  }
  .hero-visual-bar {
    background: var(--bg3); padding: 12px 20px;
    display: flex; align-items: center; gap: 8px;
    border-bottom: 1px solid var(--border);
  }
  .dot { width: 10px; height: 10px; border-radius: 50%; }

  .features-section { padding: 100px 24px; max-width: 1100px; margin: 0 auto; }
  .section-label {
    text-align: center; font-size: 12px; font-weight: 600;
    color: var(--accent); letter-spacing: 2px; text-transform: uppercase;
    margin-bottom: 16px;
  }
  .section-title {
    text-align: center; font-family: var(--font-head);
    font-size: clamp(28px, 4vw, 44px); font-weight: 700;
    letter-spacing: -1px; margin-bottom: 12px; line-height: 1.15;
  }
  .section-sub { text-align: center; color: var(--text2); font-size: 16px; margin-bottom: 60px; }
  .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
  .feature-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius-lg); padding: 28px;
    transition: all 0.3s; position: relative; overflow: hidden;
  }
  .feature-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent, var(--accent-glow), transparent);
    opacity: 0; transition: opacity 0.3s;
  }
  .feature-card:hover { border-color: var(--border2); transform: translateY(-3px); }
  .feature-card:hover::before { opacity: 1; }
  .feat-icon {
    width: 44px; height: 44px; border-radius: 10px;
    background: var(--accent-dim); display: flex; align-items: center;
    justify-content: center; font-size: 20px; margin-bottom: 18px;
    border: 1px solid rgba(0,229,122,0.15);
  }
  .feat-title { font-family: var(--font-head); font-weight: 600; font-size: 16px; margin-bottom: 8px; }
  .feat-desc { color: var(--text2); font-size: 13px; line-height: 1.6; }

  .pricing-section { padding: 100px 24px; max-width: 1000px; margin: 0 auto; }
  .pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-top: 48px; }
  .pricing-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius-lg); padding: 36px;
    transition: all 0.3s; position: relative;
  }
  .pricing-card.featured {
    background: linear-gradient(145deg, var(--surface2), var(--surface));
    border-color: rgba(0,229,122,0.3);
    box-shadow: 0 0 40px var(--accent-dim);
  }
  .featured-badge {
    position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
    background: var(--accent); color: #000;
    font-size: 11px; font-weight: 700; padding: 4px 14px; border-radius: 99px;
    text-transform: uppercase; letter-spacing: 1px;
  }
  .plan-name { font-size: 12px; font-weight: 600; color: var(--text2); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px; }
  .plan-price { font-family: var(--font-head); font-size: 48px; font-weight: 800; letter-spacing: -2px; line-height: 1; }
  .plan-price span { font-size: 16px; font-weight: 400; color: var(--text2); margin-left: 4px; }
  .plan-desc { color: var(--text2); font-size: 13px; margin: 12px 0 24px; }
  .plan-features { list-style: none; margin-bottom: 28px; }
  .plan-features li { padding: 8px 0; border-bottom: 1px solid var(--border); color: var(--text2); font-size: 13px; display: flex; gap: 10px; align-items: center; }
  .plan-features li::before { content: '✓'; color: var(--accent); font-weight: 700; flex-shrink: 0; }
  .btn-plan {
    width: 100%; padding: 12px; border-radius: var(--radius);
    font-family: var(--font-body); font-weight: 600; font-size: 14px;
    cursor: pointer; transition: all 0.2s; border: none;
  }
  .btn-plan-primary { background: var(--accent); color: #000; }
  .btn-plan-primary:hover { background: #00ff88; }
  .btn-plan-outline { background: transparent; color: var(--text); border: 1px solid var(--border2); }
  .btn-plan-outline:hover { border-color: var(--text3); background: var(--surface2); }

  /* ── APP SHELL ── */
  .app-shell { display: flex; height: 100vh; overflow: hidden; }

  .sidebar {
    width: 240px; flex-shrink: 0;
    background: var(--bg2);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    padding: 20px 0;
  }
  .sidebar-logo {
    display: flex; align-items: center; gap: 10px;
    padding: 0 20px 20px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 16px;
    font-family: var(--font-head); font-weight: 700; font-size: 16px;
  }
  .sidebar-section { font-size: 10px; font-weight: 600; color: var(--text3); text-transform: uppercase; letter-spacing: 1.5px; padding: 8px 20px 4px; }
  .sidebar-item {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 20px; color: var(--text2);
    cursor: pointer; transition: all 0.15s;
    font-weight: 500; font-size: 13px;
    position: relative;
    border-radius: 0;
  }
  .sidebar-item:hover { color: var(--text); background: var(--surface); }
  .sidebar-item.active {
    color: var(--accent);
    background: var(--accent-dim);
  }
  .sidebar-item.active::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
    background: var(--accent); border-radius: 0 2px 2px 0;
  }
  .sidebar-badge {
    margin-left: auto; background: var(--accent);
    color: #000; font-size: 10px; font-weight: 700;
    padding: 2px 7px; border-radius: 99px; min-width: 20px; text-align: center;
  }
  .sidebar-footer { margin-top: auto; padding: 16px 20px; border-top: 1px solid var(--border); }
  .user-row { display: flex; align-items: center; gap: 10px; cursor: pointer; }
  .user-avatar {
    width: 32px; height: 32px; border-radius: 8px;
    background: linear-gradient(135deg, var(--accent), #00b8d9);
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 700; color: #000;
  }
  .user-info { flex: 1; min-width: 0; }
  .user-name { font-size: 13px; font-weight: 600; }
  .user-role { font-size: 11px; color: var(--text3); }

  /* ── MAIN CONTENT ── */
  .main-content { flex: 1; overflow-y: auto; background: var(--bg); }
  .page-header {
    padding: 24px 32px 0;
    display: flex; align-items: flex-start; justify-content: space-between;
    margin-bottom: 28px;
  }
  .page-title { font-family: var(--font-head); font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
  .page-sub { color: var(--text2); font-size: 13px; margin-top: 4px; }
  .page-body { padding: 0 32px 32px; }

  /* ── STAT CARDS ── */
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
  .stat-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 22px;
    transition: border-color 0.2s;
  }
  .stat-card:hover { border-color: var(--border2); }
  .stat-label { font-size: 11px; font-weight: 600; color: var(--text3); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
  .stat-value { font-family: var(--font-head); font-size: 32px; font-weight: 700; letter-spacing: -1px; line-height: 1; }
  .stat-change {
    font-size: 12px; margin-top: 8px;
    display: flex; align-items: center; gap: 4px;
  }
  .stat-up { color: var(--accent); }
  .stat-down { color: var(--red); }

  /* ── CHARTS ── */
  .chart-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 24px;
  }
  .chart-title { font-family: var(--font-head); font-size: 15px; font-weight: 600; margin-bottom: 4px; }
  .chart-sub { font-size: 12px; color: var(--text3); margin-bottom: 24px; }
  .bar-chart { display: flex; align-items: flex-end; gap: 8px; height: 120px; }
  .bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; justify-content: flex-end; }
  .bar {
    width: 100%; border-radius: 4px 4px 0 0;
    background: var(--accent-dim); transition: background 0.2s;
    position: relative; cursor: pointer;
    border: 1px solid rgba(0,229,122,0.2);
  }
  .bar:hover { background: var(--accent-glow); border-color: var(--accent); }
  .bar-label { font-size: 10px; color: var(--text3); }

  /* ── CHAT INBOX ── */
  .inbox-layout { display: flex; height: calc(100vh - 80px); overflow: hidden; gap: 0; }
  .inbox-list {
    width: 320px; flex-shrink: 0;
    border-right: 1px solid var(--border);
    overflow-y: auto;
    background: var(--bg2);
  }
  .inbox-search {
    padding: 16px; border-bottom: 1px solid var(--border); position: sticky; top: 0;
    background: var(--bg2); z-index: 1;
  }
  .search-input {
    width: 100%; background: var(--surface); border: 1px solid var(--border);
    color: var(--text); padding: 9px 14px; border-radius: 8px;
    font-family: var(--font-body); font-size: 13px; outline: none; transition: border-color 0.2s;
  }
  .search-input:focus { border-color: var(--border2); }
  .search-input::placeholder { color: var(--text3); }
  .inbox-item {
    padding: 14px 16px;
    border-bottom: 1px solid var(--border);
    cursor: pointer; transition: background 0.15s;
    display: flex; gap: 12px;
  }
  .inbox-item:hover { background: var(--surface); }
  .inbox-item.active { background: var(--accent-dim); border-left: 2px solid var(--accent); }
  .inbox-avatar {
    width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 700; color: #000;
    background: linear-gradient(135deg, var(--accent), #00b8d9);
  }
  .inbox-meta { flex: 1; min-width: 0; }
  .inbox-name-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
  .inbox-name { font-weight: 600; font-size: 13px; }
  .inbox-time { font-size: 11px; color: var(--text3); }
  .inbox-preview { font-size: 12px; color: var(--text2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .unread-dot {
    width: 18px; height: 18px; border-radius: 99px;
    background: var(--accent); color: #000;
    font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center;
    margin-top: 2px; flex-shrink: 0;
  }
  .tag-pill {
    font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 99px;
    text-transform: uppercase; letter-spacing: 0.5px;
  }
  .tag-booking { background: var(--blue-dim); color: var(--blue); }
  .tag-faq { background: rgba(245,158,11,0.1); color: var(--orange); }
  .tag-confirmed { background: var(--accent-dim); color: var(--accent); }
  .tag-resolved { background: rgba(74,92,122,0.15); color: var(--text3); }
  .tag-pending { background: rgba(239,68,68,0.1); color: var(--red); }

  /* ── CHAT VIEW ── */
  .chat-view { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .chat-header {
    padding: 16px 24px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 14px;
    background: var(--bg2);
  }
  .chat-contact-name { font-weight: 600; font-size: 15px; }
  .chat-contact-phone { font-size: 12px; color: var(--text3); }
  .chat-status { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--accent); margin-left: auto; }
  .status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }
  .chat-messages {
    flex: 1; overflow-y: auto; padding: 24px;
    display: flex; flex-direction: column; gap: 16px;
  }
  .msg-bubble { max-width: 72%; }
  .msg-customer { align-self: flex-start; }
  .msg-ai { align-self: flex-end; }
  .msg-bubble-inner {
    padding: 12px 16px; border-radius: 14px;
    font-size: 13px; line-height: 1.6; white-space: pre-wrap;
  }
  .msg-customer .msg-bubble-inner {
    background: var(--surface2); border-radius: 4px 14px 14px 14px;
    color: var(--text);
  }
  .msg-ai .msg-bubble-inner {
    background: var(--accent); color: #000; font-weight: 500;
    border-radius: 14px 4px 14px 14px;
  }
  .msg-time { font-size: 10px; color: var(--text3); margin-top: 4px; }
  .msg-customer .msg-time { text-align: left; }
  .msg-ai .msg-time { text-align: right; }
  .ai-label {
    font-size: 10px; font-weight: 600; text-transform: uppercase;
    letter-spacing: 1px; color: var(--accent); margin-bottom: 4px; text-align: right;
  }
  .chat-input-bar {
    padding: 16px 24px; border-top: 1px solid var(--border);
    background: var(--bg2); display: flex; gap: 12px; align-items: center;
  }
  .chat-input {
    flex: 1; background: var(--surface); border: 1px solid var(--border);
    color: var(--text); padding: 11px 16px; border-radius: 10px;
    font-family: var(--font-body); font-size: 13px; outline: none;
    transition: border-color 0.2s;
  }
  .chat-input:focus { border-color: var(--border2); }
  .chat-input::placeholder { color: var(--text3); }
  .send-btn {
    background: var(--accent); border: none; color: #000;
    width: 40px; height: 40px; border-radius: 10px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; transition: all 0.2s; flex-shrink: 0;
  }
  .send-btn:hover { background: #00ff88; transform: scale(1.05); }

  /* ── ANALYTICS ── */
  .analytics-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 16px; }
  .donut-wrap { display: flex; align-items: center; justify-content: center; padding: 20px; }
  .donut-legend { display: flex; flex-direction: column; gap: 12px; }
  .legend-item { display: flex; align-items: center; gap: 10px; font-size: 13px; }
  .legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }

  /* ── SETTINGS ── */
  .settings-grid { display: grid; grid-template-columns: 200px 1fr; gap: 24px; }
  .settings-nav { display: flex; flex-direction: column; gap: 2px; }
  .settings-nav-item {
    padding: 10px 14px; border-radius: 8px; cursor: pointer;
    font-size: 13px; font-weight: 500; color: var(--text2); transition: all 0.15s;
  }
  .settings-nav-item:hover { background: var(--surface); color: var(--text); }
  .settings-nav-item.active { background: var(--accent-dim); color: var(--accent); }
  .settings-section { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 28px; margin-bottom: 16px; }
  .settings-section-title { font-family: var(--font-head); font-size: 15px; font-weight: 600; margin-bottom: 4px; }
  .settings-section-sub { font-size: 12px; color: var(--text3); margin-bottom: 24px; }
  .form-field { margin-bottom: 20px; }
  .form-label { font-size: 12px; font-weight: 600; color: var(--text2); margin-bottom: 8px; display: block; }
  .form-input {
    width: 100%; background: var(--bg3); border: 1px solid var(--border);
    color: var(--text); padding: 10px 14px; border-radius: 8px;
    font-family: var(--font-body); font-size: 13px; outline: none;
    transition: border-color 0.2s;
  }
  .form-input:focus { border-color: var(--accent); }
  .toggle-row { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid var(--border); }
  .toggle-row:last-child { border-bottom: none; }
  .toggle-info { font-size: 13px; }
  .toggle-info-sub { font-size: 12px; color: var(--text3); margin-top: 2px; }
  .toggle {
    width: 40px; height: 22px; border-radius: 99px; cursor: pointer;
    position: relative; transition: background 0.2s; flex-shrink: 0;
    border: none;
  }
  .toggle::after {
    content: ''; position: absolute; top: 3px; left: 3px;
    width: 16px; height: 16px; border-radius: 50%;
    background: white; transition: transform 0.2s;
  }
  .toggle.on { background: var(--accent); }
  .toggle.on::after { transform: translateX(18px); }
  .toggle.off { background: var(--border2); }

  .topbar {
    display: flex; align-items: center; gap: 12px;
    padding: 16px 32px; border-bottom: 1px solid var(--border);
    background: var(--bg);
  }
  .topbar-breadcrumb { font-size: 13px; color: var(--text2); }
  .topbar-sep { color: var(--text3); }
  .topbar-current { color: var(--text); font-weight: 600; }
  .topbar-actions { margin-left: auto; display: flex; gap: 10px; align-items: center; }
  .icon-btn {
    width: 34px; height: 34px; border-radius: 8px;
    background: var(--surface); border: 1px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: all 0.15s; font-size: 16px; color: var(--text2);
  }
  .icon-btn:hover { background: var(--surface2); color: var(--text); }

  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .three-col { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }

  /* Responsive */
  @media (max-width: 768px) {
    .nav { padding: 16px 20px; }
    .nav-links { display: none; }
    .sidebar { display: none; }
    .page-body { padding: 0 16px 24px; }
    .page-header { padding: 16px 16px 0; }
    .analytics-grid { grid-template-columns: 1fr; }
    .two-col, .three-col { grid-template-columns: 1fr; }
  }
`;

// ─── ICONS (inline SVG) ────────────────────────────────────────────────────────
const Icon = ({ name, size = 16 }) => {
  const icons = {
    dashboard: "📊", chat: "💬", analytics: "📈", settings: "⚙️",
    contacts: "👥", bell: "🔔", search: "🔍", send: "➤",
    bot: "🤖", calendar: "📅", zap: "⚡", shield: "🛡️",
    globe: "🌐", phone: "📱", star: "⭐", chart: "📉",
    check: "✓", arrow: "→", plus: "＋", menu: "☰",
    wa: "💬", logout: "↪", user: "👤",
  };
  return <span style={{ fontSize: size }}>{icons[name] || "○"}</span>;
};

// ─── MINI DONUT CHART (SVG) ───────────────────────────────────────────────────
const DonutChart = ({ segments }) => {
  let offset = 0;
  const r = 60, cx = 70, cy = 70, stroke = 20;
  const circumference = 2 * Math.PI * r;
  return (
    <svg width="140" height="140" viewBox="0 0 140 140">
      {segments.map((seg, i) => {
        const dash = (seg.pct / 100) * circumference;
        const gap = circumference - dash;
        const el = (
          <circle key={i} cx={cx} cy={cy} r={r}
            fill="none" stroke={seg.color} strokeWidth={stroke}
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset * circumference / 100}
            style={{ transition: "stroke-dasharray 0.5s" }}
          />
        );
        offset += seg.pct;
        return el;
      })}
      <text x={cx} y={cy + 6} textAnchor="middle" fill="#f0f4ff" fontSize="20" fontWeight="700" fontFamily="Syne">86%</text>
    </svg>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("landing"); // landing | app
  const [appPage, setAppPage] = useState("dashboard");
  const [activeChat, setActiveChat] = useState(DUMMY_MESSAGES[0]);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState(DUMMY_CHAT);
  const [toggles, setToggles] = useState({ ai: true, reminders: true, faq: false, dark: true });
  const [settingsTab, setSettingsTab] = useState("general");
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    const newMsg = { id: Date.now(), role: "customer", text: chatInput, time: new Date().toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'}) };
    setMessages(prev => [...prev, newMsg]);
    setChatInput("");
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: "ai",
        text: "Thank you for your message! Our AI receptionist has received your query and will respond shortly. For urgent matters, please call +1 555-0100.",
        time: new Date().toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})
      }]);
    }, 1200);
  };

  // ── LANDING PAGE ─────────────────────────────────────────────────────────────
  if (view === "landing") {
    return (
      <>
        <style>{styles}</style>
        <div className="landing">
          {/* NAV */}
          <nav className="nav">
            <div className="nav-logo">
              <div className="logo-icon">💬</div>
              ReceptAI
            </div>
            <div className="nav-links">
              <span className="nav-link">Features</span>
              <span className="nav-link">Pricing</span>
              <span className="nav-link">Docs</span>
              <span className="nav-link">Blog</span>
            </div>
            <button className="nav-cta" onClick={() => setView("app")}>
              Start Free Trial →
            </button>
          </nav>

          {/* HERO */}
          <div className="hero">
            <div className="hero-badge">🤖 AI-Powered WhatsApp Automation</div>
            <h1>Your Clinic's <span>AI Receptionist</span> Never Sleeps</h1>
            <p>Automate WhatsApp replies, book appointments, and delight patients — all on autopilot. Set up in 5 minutes.</p>
            <div className="hero-ctas">
              <button className="btn-primary" onClick={() => setView("app")}>
                🚀 Start Free — No card needed
              </button>
              <button className="btn-secondary">Watch 2-min demo</button>
            </div>

            {/* MOCK DASHBOARD PREVIEW */}
            <div className="hero-visual">
              <div className="hero-visual-bar">
                <div className="dot" style={{background:"#ef4444"}}/>
                <div className="dot" style={{background:"#f59e0b"}}/>
                <div className="dot" style={{background:"#22c55e"}}/>
                <span style={{marginLeft:8, fontSize:12, color:"var(--text3)"}}>receptai.app — Dashboard</span>
              </div>
              <div style={{padding:"20px 24px", display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:12}}>
                {[{l:"Messages Today",v:"127",c:"↑ 23%"},{l:"AI Replied",v:"119",c:"93.7%"},{l:"Bookings",v:"34",c:"↑ 12%"},{l:"Response Time",v:"1.1s",c:"avg"}].map((s,i)=>(
                  <div key={i} style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:10,padding:"14px 16px"}}>
                    <div style={{fontSize:10,color:"var(--text3)",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>{s.l}</div>
                    <div style={{fontFamily:"Syne",fontSize:26,fontWeight:700,letterSpacing:-1}}>{s.v}</div>
                    <div style={{fontSize:11,color:"var(--accent)",marginTop:4}}>{s.c}</div>
                  </div>
                ))}
              </div>
              <div style={{padding:"0 24px 20px", display:"grid", gridTemplateColumns:"2fr 1fr", gap:12}}>
                <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:10,padding:"16px"}}>
                  <div style={{fontSize:12,fontWeight:600,marginBottom:12}}>Recent Conversations</div>
                  {DUMMY_MESSAGES.slice(0,3).map(m=>(
                    <div key={m.id} style={{display:"flex",gap:10,padding:"8px 0",borderBottom:"1px solid var(--border)"}}>
                      <div style={{width:30,height:30,borderRadius:8,background:"var(--accent-dim)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"var(--accent)",flexShrink:0}}>{m.avatar}</div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:12,fontWeight:600}}>{m.contact}</div>
                        <div style={{fontSize:11,color:"var(--text3)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{m.preview}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:10,padding:"16px"}}>
                  <div style={{fontSize:12,fontWeight:600,marginBottom:12}}>AI Status</div>
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    {["Auto-Reply","FAQ Bot","Booking","Reminders"].map((f,i)=>(
                      <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12}}>
                        <span style={{color:"var(--text2)"}}>{f}</span>
                        <span style={{color:"var(--accent)",fontSize:10,fontWeight:700}}>ON</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FEATURES */}
          <div className="features-section">
            <div className="section-label">Everything You Need</div>
            <h2 className="section-title">Built for clinics &amp; small businesses</h2>
            <p className="section-sub">Replace your front desk with an AI that works 24/7</p>
            <div className="features-grid">
              {[
                {icon:"🤖",t:"AI Auto-Replies",d:"GPT-4 powered responses that sound natural. Customers can't tell it's AI."},
                {icon:"📅",t:"Smart Booking System",d:"Customers book appointments via WhatsApp chat. Auto-syncs with your calendar."},
                {icon:"💡",t:"FAQ Assistant",d:"Train your AI with 100+ custom FAQs about your business, hours, services."},
                {icon:"📊",t:"Analytics Dashboard",d:"Track message volume, AI accuracy, booking rates, and customer satisfaction."},
                {icon:"🔔",t:"Auto Reminders",d:"Send appointment reminders 24h and 1h before. Reduce no-shows by 60%."},
                {icon:"🏢",t:"Multi-Business",d:"Manage multiple clinics or locations from one unified dashboard."},
                {icon:"👥",t:"Contact Manager",d:"Auto-save customer profiles, appointment history, and preferences."},
                {icon:"⚡",t:"Instant Setup",d:"Connect your WhatsApp Business account in under 5 minutes. No coding needed."},
                {icon:"🌙",t:"Dark/Light Mode",d:"Beautiful interface your team will actually enjoy using every day."},
              ].map((f,i)=>(
                <div className="feature-card" key={i}>
                  <div className="feat-icon">{f.icon}</div>
                  <div className="feat-title">{f.t}</div>
                  <div className="feat-desc">{f.d}</div>
                </div>
              ))}
            </div>
          </div>

          {/* PRICING */}
          <div className="pricing-section">
            <div className="section-label">Simple Pricing</div>
            <h2 className="section-title">Start free, scale as you grow</h2>
            <p className="section-sub">No hidden fees. Cancel anytime.</p>
            <div className="pricing-grid">
              {[
                {name:"Starter",price:"$0",desc:"Perfect for trying it out",features:["500 AI messages/mo","1 WhatsApp number","Basic FAQ builder","Email support"],btn:"Get started free",outline:true},
                {name:"Pro",price:"$49",desc:"For growing clinics",features:["10,000 AI messages/mo","3 WhatsApp numbers","Advanced booking system","Priority support","Analytics dashboard","Custom AI training"],btn:"Start Pro trial",featured:true},
                {name:"Enterprise",price:"$149",desc:"For multi-location businesses",features:["Unlimited messages","Unlimited numbers","Multi-business dashboard","Dedicated support","Custom integrations","White-label option"],btn:"Contact sales",outline:true},
              ].map((p,i)=>(
                <div className={`pricing-card ${p.featured?"featured":""}`} key={i}>
                  {p.featured && <div className="featured-badge">Most Popular</div>}
                  <div className="plan-name">{p.name}</div>
                  <div className="plan-price">{p.price}<span>/month</span></div>
                  <div className="plan-desc">{p.desc}</div>
                  <ul className="plan-features">
                    {p.features.map((f,j)=><li key={j}>{f}</li>)}
                  </ul>
                  <button className={`btn-plan ${p.outline?"btn-plan-outline":"btn-plan-primary"}`} onClick={()=>setView("app")}>{p.btn}</button>
                </div>
              ))}
            </div>
          </div>

          {/* FOOTER CTA */}
          <div style={{textAlign:"center",padding:"80px 24px",borderTop:"1px solid var(--border)"}}>
            <h2 style={{fontFamily:"var(--font-head)",fontSize:40,fontWeight:800,letterSpacing:-1,marginBottom:16}}>Ready to automate your<br/><span style={{color:"var(--accent)"}}>WhatsApp inbox?</span></h2>
            <p style={{color:"var(--text2)",marginBottom:32}}>Join 500+ clinics already saving 4+ hours per day</p>
            <button className="btn-primary" onClick={()=>setView("app")} style={{margin:"0 auto"}}>
              🚀 Start Free Trial — No card needed
            </button>
            <p style={{marginTop:48,color:"var(--text3)",fontSize:12}}>© 2026 ReceptAI · Privacy · Terms · support@receptai.app</p>
          </div>
        </div>
      </>
    );
  }

  // ── APP SHELL ─────────────────────────────────────────────────────────────────
  const navItems = [
    {id:"dashboard",label:"Dashboard",icon:"📊"},
    {id:"inbox",label:"Chat Inbox",icon:"💬",badge:4},
    {id:"analytics",label:"Analytics",icon:"📈"},
    {id:"contacts",label:"Contacts",icon:"👥"},
    {id:"settings",label:"Settings",icon:"⚙️"},
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="app-shell">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-logo">
            <div className="logo-icon" style={{width:30,height:30,fontSize:15}}>💬</div>
            ReceptAI
          </div>
          <div className="sidebar-section">Main</div>
          {navItems.map(item => (
            <div key={item.id} className={`sidebar-item ${appPage===item.id?"active":""}`} onClick={()=>setAppPage(item.id)}>
              <span>{item.icon}</span>
              {item.label}
              {item.badge && <span className="sidebar-badge">{item.badge}</span>}
            </div>
          ))}
          <div className="sidebar-section" style={{marginTop:16}}>Business</div>
          {[{id:"pricing",label:"Upgrade Plan",icon:"⭐"},{id:"help",label:"Help & Docs",icon:"📖"}].map(item=>(
            <div key={item.id} className="sidebar-item" onClick={()=>item.id==="pricing"&&setView("landing")}>
              <span>{item.icon}</span>
              {item.label}
            </div>
          ))}
          <div className="sidebar-footer">
            <div className="user-row">
              <div className="user-avatar">DM</div>
              <div className="user-info">
                <div className="user-name">Dr. Martinez</div>
                <div className="user-role">Admin · Pro Plan</div>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <div className="main-content">
          {/* TOPBAR */}
          <div className="topbar">
            <span className="topbar-breadcrumb">ReceptAI</span>
            <span className="topbar-breadcrumb topbar-sep">›</span>
            <span className="topbar-current">{navItems.find(n=>n.id===appPage)?.label || appPage}</span>
            <div className="topbar-actions">
              <div className="icon-btn" title="Notifications">🔔</div>
              <div className="icon-btn" title="Search">🔍</div>
              <button className="btn-primary" style={{padding:"8px 16px",fontSize:13}} onClick={()=>setView("landing")}>← Back to Landing</button>
            </div>
          </div>

          {/* ── DASHBOARD ── */}
          {appPage === "dashboard" && (
            <div>
              <div className="page-header">
                <div>
                  <div className="page-title">Good morning, Dr. Martinez 👋</div>
                  <div className="page-sub">Thursday, May 28 · AI Receptionist is active and handling messages</div>
                </div>
                <button className="btn-primary" style={{padding:"10px 18px",fontSize:13}}>+ Add Business</button>
              </div>
              <div className="page-body">
                {/* STATS */}
                <div className="stats-grid">
                  {[
                    {l:"Messages Today",v:"127",c:"↑ 23% vs yesterday",up:true},
                    {l:"AI Auto-Replied",v:"119",c:"93.7% automation rate",up:true},
                    {l:"Bookings Today",v:"34",c:"↑ 12% this week",up:true},
                    {l:"Avg Response Time",v:"1.2s",c:"↓ 0.3s improvement",up:true},
                    {l:"Customer Rating",v:"4.8★",c:"Based on 89 reviews",up:true},
                    {l:"No-Shows Prevented",v:"8",c:"via AI reminders",up:true},
                  ].map((s,i)=>(
                    <div className="stat-card" key={i}>
                      <div className="stat-label">{s.l}</div>
                      <div className="stat-value">{s.v}</div>
                      <div className={`stat-change ${s.up?"stat-up":"stat-down"}`}>{s.c}</div>
                    </div>
                  ))}
                </div>

                {/* CHART + RECENT */}
                <div className="two-col" style={{marginBottom:16}}>
                  <div className="chart-card">
                    <div className="chart-title">Messages This Year</div>
                    <div className="chart-sub">Total AI-handled conversations</div>
                    <div className="bar-chart">
                      {ANALYTICS.growth.map((v,i)=>{
                        const max = Math.max(...ANALYTICS.growth);
                        const h = (v/max)*100;
                        return (
                          <div className="bar-wrap" key={i}>
                            <div className="bar" style={{height:`${h}%`}} title={`${v} messages`}/>
                            <div className="bar-label">{ANALYTICS.monthLabels[i].slice(0,1)}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="chart-card">
                    <div className="chart-title">AI Performance</div>
                    <div className="chart-sub">This month breakdown</div>
                    <div style={{display:"flex",alignItems:"center",gap:24,marginTop:8}}>
                      <DonutChart segments={[{pct:86,color:"#00e57a"},{pct:9,color:"#3b82f6"},{pct:5,color:"#f59e0b"}]}/>
                      <div className="donut-legend">
                        {[{c:"#00e57a",l:"AI Resolved",v:"86%"},{c:"#3b82f6",l:"Escalated",v:"9%"},{c:"#f59e0b",l:"Pending",v:"5%"}].map((d,i)=>(
                          <div className="legend-item" key={i}>
                            <div className="legend-dot" style={{background:d.c}}/>
                            <div>
                              <div style={{fontSize:12,fontWeight:600}}>{d.v}</div>
                              <div style={{fontSize:11,color:"var(--text3)"}}>{d.l}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* RECENT CONVERSATIONS */}
                <div className="chart-card">
                  <div className="chart-title">Recent Conversations</div>
                  <div className="chart-sub">Live feed · Click to open in inbox</div>
                  <div>
                    {DUMMY_MESSAGES.map(m=>(
                      <div key={m.id} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 0",borderBottom:"1px solid var(--border)",cursor:"pointer"}} onClick={()=>{setActiveChat(m);setAppPage("inbox");}}>
                        <div style={{width:38,height:38,borderRadius:9,background:"linear-gradient(135deg,var(--accent-dim),var(--blue-dim))",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:12,color:"var(--accent)",flexShrink:0}}>{m.avatar}</div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                            <span style={{fontWeight:600,fontSize:13}}>{m.contact}</span>
                            <span style={{fontSize:11,color:"var(--text3)"}}>{m.time}</span>
                          </div>
                          <div style={{fontSize:12,color:"var(--text2)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{m.preview}</div>
                        </div>
                        <span className={`tag-pill tag-${m.tag}`}>{m.tag}</span>
                        {m.unread > 0 && <div className="unread-dot">{m.unread}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── INBOX ── */}
          {appPage === "inbox" && (
            <div style={{height:"calc(100vh - 61px)",overflow:"hidden"}}>
              <div className="inbox-layout">
                {/* CONVERSATION LIST */}
                <div className="inbox-list">
                  <div className="inbox-search">
                    <input className="search-input" placeholder="🔍  Search conversations…" />
                  </div>
                  {DUMMY_MESSAGES.map(m=>(
                    <div key={m.id} className={`inbox-item ${activeChat.id===m.id?"active":""}`} onClick={()=>setActiveChat(m)}>
                      <div className="inbox-avatar">{m.avatar}</div>
                      <div className="inbox-meta">
                        <div className="inbox-name-row">
                          <span className="inbox-name">{m.contact}</span>
                          <span className="inbox-time">{m.time}</span>
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}>
                          <span className={`tag-pill tag-${m.tag}`}>{m.tag}</span>
                        </div>
                        <div className="inbox-preview">{m.preview}</div>
                      </div>
                      {m.unread > 0 && <div className="unread-dot" style={{alignSelf:"flex-start"}}>{m.unread}</div>}
                    </div>
                  ))}
                </div>

                {/* CHAT VIEW */}
                <div className="chat-view">
                  <div className="chat-header">
                    <div className="inbox-avatar">{activeChat.avatar}</div>
                    <div>
                      <div className="chat-contact-name">{activeChat.contact}</div>
                      <div className="chat-contact-phone">{activeChat.phone}</div>
                    </div>
                    <div className="chat-status">
                      <div className="status-dot"/>
                      AI Active
                    </div>
                    <div style={{marginLeft:8,display:"flex",gap:8}}>
                      {["📅","📋","⋯"].map((a,i)=>(
                        <div key={i} className="icon-btn">{a}</div>
                      ))}
                    </div>
                  </div>

                  <div className="chat-messages">
                    {messages.map(msg=>(
                      <div key={msg.id} className={`msg-bubble msg-${msg.role}`}>
                        {msg.role==="ai" && <div className="ai-label">🤖 AI Receptionist</div>}
                        <div className="msg-bubble-inner">{msg.text}</div>
                        <div className="msg-time">{msg.time}</div>
                      </div>
                    ))}
                    <div ref={chatEndRef}/>
                  </div>

                  <div className="chat-input-bar">
                    <input
                      className="chat-input"
                      placeholder="Type a message or let AI handle it…"
                      value={chatInput}
                      onChange={e=>setChatInput(e.target.value)}
                      onKeyDown={e=>e.key==="Enter"&&sendMessage()}
                    />
                    <button className="send-btn" onClick={sendMessage}>➤</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── ANALYTICS ── */}
          {appPage === "analytics" && (
            <div>
              <div className="page-header">
                <div>
                  <div className="page-title">Analytics</div>
                  <div className="page-sub">Performance insights · Last 30 days</div>
                </div>
                <div style={{display:"flex",gap:8}}>
                  {["7d","30d","90d","1y"].map(r=>(
                    <button key={r} style={{padding:"7px 14px",borderRadius:8,border:"1px solid var(--border)",background:r==="30d"?"var(--accent-dim)":"transparent",color:r==="30d"?"var(--accent)":"var(--text2)",cursor:"pointer",fontSize:12,fontWeight:600}}>{r}</button>
                  ))}
                </div>
              </div>
              <div className="page-body">
                <div className="stats-grid" style={{marginBottom:20}}>
                  {[
                    {l:"Total Messages",v:"1,284",c:"↑ 18% vs last month"},
                    {l:"AI Replied",v:"1,102",c:"85.8% automation"},
                    {l:"Bookings Made",v:"347",c:"↑ 24%"},
                    {l:"Avg Response",v:"1.2s",c:"Industry avg: 4min"},
                    {l:"Satisfaction Score",v:"94%",c:"Based on 312 reviews"},
                    {l:"Revenue Attributed",v:"$12,400",c:"From AI bookings"},
                  ].map((s,i)=>(
                    <div className="stat-card" key={i}>
                      <div className="stat-label">{s.l}</div>
                      <div className="stat-value">{s.v}</div>
                      <div className="stat-change stat-up">{s.c}</div>
                    </div>
                  ))}
                </div>
                <div className="analytics-grid">
                  <div className="chart-card">
                    <div className="chart-title">Message Volume by Month</div>
                    <div className="chart-sub">AI-handled conversations per month · 2026</div>
                    <div className="bar-chart" style={{height:160}}>
                      {ANALYTICS.growth.map((v,i)=>{
                        const max = Math.max(...ANALYTICS.growth);
                        return (
                          <div className="bar-wrap" key={i}>
                            <div className="bar" style={{height:`${(v/max)*100}%`}}/>
                            <div className="bar-label">{ANALYTICS.monthLabels[i].slice(0,3)}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="chart-card">
                    <div className="chart-title">Resolution Types</div>
                    <div className="chart-sub">How messages are resolved</div>
                    <div style={{display:"flex",flexDirection:"column",gap:14,marginTop:12}}>
                      {[{l:"AI Auto-Resolved",v:86,c:"#00e57a"},{l:"Human Escalation",v:9,c:"#3b82f6"},{l:"Booking Completed",v:27,c:"#f59e0b"},{l:"FAQ Answered",v:44,c:"#8b5cf6"}].map((item,i)=>(
                        <div key={i}>
                          <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:6}}>
                            <span style={{color:"var(--text2)"}}>{item.l}</span>
                            <span style={{fontWeight:600}}>{item.v}%</span>
                          </div>
                          <div style={{background:"var(--bg3)",borderRadius:99,height:6,overflow:"hidden"}}>
                            <div style={{width:`${item.v}%`,height:"100%",borderRadius:99,background:item.c,transition:"width 1s ease"}}/>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── CONTACTS ── */}
          {appPage === "contacts" && (
            <div>
              <div className="page-header">
                <div>
                  <div className="page-title">Contacts</div>
                  <div className="page-sub">437 customers · Auto-synced from WhatsApp</div>
                </div>
                <button className="btn-primary" style={{padding:"10px 18px",fontSize:13}}>+ Import Contacts</button>
              </div>
              <div className="page-body">
                <div className="chart-card">
                  <div style={{marginBottom:16}}>
                    <input className="search-input" style={{maxWidth:320}} placeholder="🔍  Search contacts…" />
                  </div>
                  <table style={{width:"100%",borderCollapse:"collapse"}}>
                    <thead>
                      <tr style={{borderBottom:"1px solid var(--border)"}}>
                        {["Contact","Phone","Last Message","Bookings","Status"].map(h=>(
                          <th key={h} style={{textAlign:"left",padding:"10px 12px",fontSize:11,fontWeight:600,color:"var(--text3)",textTransform:"uppercase",letterSpacing:1}}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {DUMMY_MESSAGES.map(m=>(
                        <tr key={m.id} style={{borderBottom:"1px solid var(--border)"}} className="inbox-item">
                          <td style={{padding:"14px 12px"}}>
                            <div style={{display:"flex",alignItems:"center",gap:10}}>
                              <div className="inbox-avatar" style={{width:34,height:34,fontSize:11}}>{m.avatar}</div>
                              <span style={{fontWeight:600,fontSize:13}}>{m.contact}</span>
                            </div>
                          </td>
                          <td style={{padding:"14px 12px",color:"var(--text2)",fontSize:13}}>{m.phone}</td>
                          <td style={{padding:"14px 12px",color:"var(--text2)",fontSize:12}}>{m.time}</td>
                          <td style={{padding:"14px 12px",fontWeight:600,fontSize:13}}>{Math.floor(Math.random()*10)+1}</td>
                          <td style={{padding:"14px 12px"}}>
                            <span className={`tag-pill tag-${m.status==="resolved"?"confirmed":m.status}`}>{m.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── SETTINGS ── */}
          {appPage === "settings" && (
            <div>
              <div className="page-header">
                <div>
                  <div className="page-title">Settings</div>
                  <div className="page-sub">Manage your AI receptionist and business settings</div>
                </div>
              </div>
              <div className="page-body">
                <div className="settings-grid">
                  <div className="settings-nav">
                    {["general","ai","notifications","billing","security"].map(tab=>(
                      <div key={tab} className={`settings-nav-item ${settingsTab===tab?"active":""}`} onClick={()=>setSettingsTab(tab)} style={{textTransform:"capitalize"}}>
                        {tab}
                      </div>
                    ))}
                  </div>
                  <div>
                    {settingsTab === "general" && (
                      <>
                        <div className="settings-section">
                          <div className="settings-section-title">Business Profile</div>
                          <div className="settings-section-sub">Update your clinic information</div>
                          <div className="two-col">
                            <div className="form-field">
                              <label className="form-label">Business Name</label>
                              <input className="form-input" defaultValue="Martinez Family Clinic" />
                            </div>
                            <div className="form-field">
                              <label className="form-label">Phone Number</label>
                              <input className="form-input" defaultValue="+1 555-0100" />
                            </div>
                          </div>
                          <div className="form-field">
                            <label className="form-label">Business Hours</label>
                            <input className="form-input" defaultValue="Mon–Fri 8am–6pm · Sat 9am–2pm" />
                          </div>
                          <div className="form-field">
                            <label className="form-label">Business Address</label>
                            <input className="form-input" defaultValue="123 Health St, San Francisco, CA 94102" />
                          </div>
                          <button className="btn-primary" style={{padding:"10px 20px",fontSize:13}}>Save Changes</button>
                        </div>
                      </>
                    )}
                    {settingsTab === "ai" && (
                      <div className="settings-section">
                        <div className="settings-section-title">AI Configuration</div>
                        <div className="settings-section-sub">Control how your AI receptionist behaves</div>
                        {[
                          {k:"ai",l:"AI Auto-Reply",s:"Automatically respond to all incoming messages"},
                          {k:"reminders",l:"Appointment Reminders",s:"Send automated 24h and 1h reminders"},
                          {k:"faq",l:"FAQ Mode",s:"Answer frequently asked questions automatically"},
                        ].map(({k,l,s})=>(
                          <div className="toggle-row" key={k}>
                            <div>
                              <div className="toggle-info">{l}</div>
                              <div className="toggle-info-sub">{s}</div>
                            </div>
                            <button className={`toggle ${toggles[k]?"on":"off"}`} onClick={()=>setToggles(t=>({...t,[k]:!t[k]}))}/>
                          </div>
                        ))}
                        <div style={{marginTop:20}} className="form-field">
                          <label className="form-label">AI Personality / Tone</label>
                          <select className="form-input">
                            <option>Professional & Friendly</option>
                            <option>Formal</option>
                            <option>Casual</option>
                            <option>Empathetic (Healthcare)</option>
                          </select>
                        </div>
                        <div className="form-field">
                          <label className="form-label">Custom AI Instructions</label>
                          <textarea className="form-input" rows={4} style={{resize:"vertical"}} defaultValue="Always greet patients warmly. Never share sensitive medical info. Refer urgent cases to call the clinic directly."/>
                        </div>
                        <button className="btn-primary" style={{padding:"10px 20px",fontSize:13}}>Update AI Settings</button>
                      </div>
                    )}
                    {settingsTab === "billing" && (
                      <div className="settings-section">
                        <div className="settings-section-title">Billing & Plan</div>
                        <div className="settings-section-sub">Manage your subscription</div>
                        <div style={{background:"var(--accent-dim)",border:"1px solid rgba(0,229,122,0.2)",borderRadius:12,padding:"20px 24px",marginBottom:20}}>
                          <div style={{fontFamily:"var(--font-head)",fontSize:18,fontWeight:700,color:"var(--accent)"}}>Pro Plan</div>
                          <div style={{color:"var(--text2)",fontSize:13,marginTop:4}}>$49/month · Renews June 28, 2026</div>
                          <div style={{marginTop:12,display:"flex",gap:8,flexWrap:"wrap"}}>
                            {["10,000 msg/mo","3 WhatsApp numbers","Analytics","Priority support"].map(f=>(
                              <span key={f} style={{background:"var(--accent)",color:"#000",fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:99}}>{f}</span>
                            ))}
                          </div>
                        </div>
                        <button className="btn-secondary" style={{padding:"10px 20px",fontSize:13}}>Upgrade to Enterprise</button>
                      </div>
                    )}
                    {(settingsTab === "notifications" || settingsTab === "security") && (
                      <div className="settings-section">
                        <div className="settings-section-title" style={{textTransform:"capitalize"}}>{settingsTab}</div>
                        <div className="settings-section-sub">Settings for {settingsTab}</div>
                        <div style={{color:"var(--text2)",fontSize:14,padding:"20px 0"}}>⚙️ {settingsTab.charAt(0).toUpperCase()+settingsTab.slice(1)} settings coming soon in next update.</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
