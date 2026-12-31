'use client';

import { useState, useEffect } from 'react';
import { CATEGORIES, CATEGORY_META } from '@/lib/categories';
import { useTheme } from '@/components/ThemeProvider';

type PermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

interface KnowledgeLevel {
  category: string;
  level: number;
}

interface Stats {
  total: number;
  saved: number;
  quizzes: number;
  knowledgeLevels: KnowledgeLevel[];
}

function levelToDepth(level: number): 1 | 2 | 3 {
  if (level >= 67) return 3;
  if (level >= 34) return 2;
  return 1;
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
    </svg>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[9px] font-bold tracking-[0.2em] uppercase mb-3" style={{ color: 'var(--text-muted)' }}>
      {children}
    </p>
  );
}

export default function SettingsPage() {
  const { theme, toggle } = useTheme();
  const isDay = theme === 'day';

  const [permission, setPermission] = useState<PermissionState>('default');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [notification, setNotification] = useState('');
  const [enabledCategories, setEnabledCategories] = useState<Set<string>>(new Set(CATEGORIES));
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    if (!('Notification' in window)) {
      setPermission('unsupported');
    } else {
      setPermission(Notification.permission as PermissionState);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then((reg) => {
          reg.pushManager.getSubscription().then((sub) => setSubscribed(!!sub));
        });
      }
    }
    fetch('/api/stats').then((r) => r.json()).then(setStats).catch(() => {});
  }, []);

  const handleSubscribe = async () => {
    if (subscribing) return;
    setSubscribing(true);
    setNotification('');
    try {
      const perm = await Notification.requestPermission();
      setPermission(perm as PermissionState);
      if (perm !== 'granted') {
        setNotification('Permission was denied.');
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        setNotification('Push not configured — add NEXT_PUBLIC_VAPID_PUBLIC_KEY');
        return;
      }
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey) as unknown as BufferSource,
      });
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub.toJSON()),
      });
      if (res.ok) {
        setSubscribed(true);
        setNotification('Push notifications enabled.');
      } else {
        setNotification('Failed to save subscription.');
      }
    } catch (err) {
      setNotification(`Error: ${err instanceof Error ? err.message : 'unknown'}`);
    } finally {
      setSubscribing(false);
    }
  };

  const handleUnsubscribe = async () => {
    setSubscribing(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await sub.unsubscribe();
        await fetch('/api/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
      }
      setSubscribed(false);
      setNotification('Notifications disabled.');
    } finally {
      setSubscribing(false);
    }
  };

  const handleTestNotification = async () => {
    setNotification('');
    const res = await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'birb', body: 'Your daily knowledge bite is ready.', url: '/' }),
    });
    if (res.ok) setNotification('Test notification sent.');
    else setNotification('Failed to send. Check server logs.');
  };

  const toggleCategory = (cat: string) => {
    setEnabledCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  return (
    <div className="flex flex-col min-h-dvh px-4 pt-8 pb-6" style={{ color: 'var(--text)' }}>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold tracking-widest uppercase mb-1" style={{ letterSpacing: '0.18em' }}>
            settings
          </h1>
          <p className="text-[11px] tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
            customize your experience
          </p>
        </div>
        <button
          onClick={toggle}
          className="p-2 rounded-full transition-all duration-200 active:scale-90"
          style={{ background: 'var(--border)', color: 'var(--text-muted)' }}
          aria-label={isDay ? 'Switch to night mode' : 'Switch to day mode'}
        >
          {isDay ? <MoonIcon /> : <SunIcon />}
        </button>
      </div>

      {/* Knowledge section */}
      <section className="rounded-2xl p-4 mb-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <SectionLabel>knowledge</SectionLabel>

        {/* Stat pills */}
        <div className="flex gap-2 mb-5">
          {[
            { label: 'BITES', value: stats?.total ?? '—' },
            { label: 'SAVED', value: stats?.saved ?? '—' },
            { label: 'QUIZZES', value: stats?.quizzes ?? '—' },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex-1 rounded-xl p-3 text-center"
              style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}
            >
              <p className="text-base font-bold" style={{ color: 'var(--text)' }}>{value}</p>
              <p className="text-[9px] font-bold tracking-widest uppercase mt-0.5" style={{ color: 'var(--text-muted)' }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Per-category knowledge bars */}
        <div className="space-y-3">
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const kl = stats?.knowledgeLevels.find((k) => k.category === cat);
            const level = kl?.level ?? 0;
            const depth = levelToDepth(level);
            const depthLabel = depth === 3 ? 'ADV' : depth === 2 ? 'INT' : 'BEG';
            return (
              <div key={cat}>
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className="text-[10px] font-bold tracking-widest uppercase"
                    style={{ color: meta.color }}
                  >
                    {meta.label}
                  </span>
                  <span className="text-[9px] font-medium tracking-widest" style={{ color: 'var(--text-muted)' }}>
                    {depthLabel} · {level}
                  </span>
                </div>
                <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${level}%`, background: meta.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Content section */}
      <section className="rounded-2xl p-4 mb-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <SectionLabel>content</SectionLabel>
        <div className="space-y-2">
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const enabled = enabledCategories.has(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className="w-full flex items-center justify-between p-3 rounded-xl transition-all active:scale-[0.98]"
                style={{
                  background: enabled ? `${meta.color}12` : 'var(--bg)',
                  border: `1px solid ${enabled ? meta.color + '33' : 'var(--border)'}`,
                }}
              >
                <div className="text-left">
                  <p
                    className="text-[10px] font-bold tracking-widest uppercase"
                    style={{ color: enabled ? meta.color : 'var(--text-muted)' }}
                  >
                    {meta.label}
                  </p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {meta.desc}
                  </p>
                </div>
                <div
                  className="w-10 h-5 rounded-full transition-all duration-200 relative ml-3 flex-shrink-0"
                  style={{ background: enabled ? meta.color : 'var(--border)' }}
                >
                  <div
                    className="absolute top-0.5 w-4 h-4 rounded-full shadow transition-all duration-200"
                    style={{ left: enabled ? 20 : 2, background: 'var(--bg-card)' }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Notifications section */}
      <section className="rounded-2xl p-4 mb-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <SectionLabel>notifications</SectionLabel>

        {permission === 'unsupported' ? (
          <p className="text-[11px] rounded-xl p-3" style={{ color: 'var(--text-muted)', background: 'var(--bg)' }}>
            Push notifications are not supported in this browser.
          </p>
        ) : permission === 'denied' ? (
          <p className="text-[11px] rounded-xl p-3" style={{ color: '#d97706', background: 'rgba(217,119,6,0.08)' }}>
            Notifications are blocked. Enable them in your browser settings, then reload.
          </p>
        ) : subscribed ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[11px]" style={{ color: '#059669' }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#059669' }} />
              notifications active
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleTestNotification}
                className="flex-1 py-2.5 rounded-xl text-[11px] font-medium tracking-widest uppercase active:scale-95 transition-transform"
                style={{ background: 'var(--bg)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
              >
                Send test
              </button>
              <button
                onClick={handleUnsubscribe}
                disabled={subscribing}
                className="flex-1 py-2.5 rounded-xl text-[11px] font-medium tracking-widest uppercase active:scale-95 transition-transform disabled:opacity-40"
                style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444' }}
              >
                Disable
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={handleSubscribe}
            disabled={subscribing}
            className="w-full py-3 rounded-xl text-[11px] font-bold tracking-widest uppercase active:scale-95 transition-transform disabled:opacity-40"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            {subscribing ? 'enabling...' : 'enable notifications'}
          </button>
        )}

        {notification && (
          <p className="text-[10px] mt-3 rounded-xl px-3 py-2" style={{ color: 'var(--text-muted)', background: 'var(--bg)' }}>
            {notification}
          </p>
        )}
      </section>

      {/* About section */}
      <section className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <SectionLabel>about</SectionLabel>
        <p className="text-sm font-bold tracking-widest uppercase" style={{ color: 'var(--text)' }}>birb</p>
        <p className="text-[10px] mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Daily knowledge bites powered by Gemini.
          Built for lifelong learners.
        </p>
        <p className="text-[9px] mt-2 tracking-widest" style={{ color: 'var(--border)' }}>v0.1.0</p>
      </section>
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}
