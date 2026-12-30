'use client';

import { useState, useEffect } from 'react';
import { CATEGORIES, CATEGORY_META } from '@/lib/categories';

type PermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

export default function SettingsPage() {
  const [permission, setPermission] = useState<PermissionState>('default');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [notification, setNotification] = useState('');
  const [enabledCategories, setEnabledCategories] = useState<Set<string>>(new Set(CATEGORIES));

  useEffect(() => {
    if (!('Notification' in window)) {
      setPermission('unsupported');
      return;
    }
    setPermission(Notification.permission as PermissionState);

    // Check if already subscribed
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        reg.pushManager.getSubscription().then((sub) => {
          setSubscribed(!!sub);
        });
      });
    }
  }, []);

  const handleSubscribe = async () => {
    if (subscribing) return;
    setSubscribing(true);
    setNotification('');

    try {
      const perm = await Notification.requestPermission();
      setPermission(perm as PermissionState);

      if (perm !== 'granted') {
        setNotification('Notification permission was denied.');
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

      if (!vapidKey) {
        setNotification('Push notifications not configured. Add NEXT_PUBLIC_VAPID_PUBLIC_KEY to .env.local');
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
        setNotification('Push notifications enabled! 🎉');
      } else {
        setNotification('Failed to save subscription. Try again.');
      }
    } catch (err) {
      setNotification(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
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

  const toggleCategory = (cat: string) => {
    setEnabledCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleTestNotification = async () => {
    setNotification('');
    const res = await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '🐦 Berd', body: 'Your daily knowledge bite is ready!', url: '/' }),
    });
    if (res.ok) setNotification('Test notification sent!');
    else setNotification('Failed to send. Check server logs.');
  };

  return (
    <div className="flex flex-col min-h-screen px-4 pt-10 pb-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-xs text-[#555] mt-0.5">Customize your Berd experience</p>
      </div>

      {/* Push notifications section */}
      <section className="bg-[#1a1a1a] rounded-2xl p-5 mb-4 border border-white/5">
        <div className="flex items-start gap-3 mb-4">
          <div className="text-2xl">🔔</div>
          <div>
            <h2 className="font-semibold text-white">Push Notifications</h2>
            <p className="text-xs text-[#666] mt-0.5">Get daily knowledge bites pushed to your device</p>
          </div>
        </div>

        {permission === 'unsupported' ? (
          <p className="text-xs text-[#666] bg-[#222] rounded-xl p-3">
            Push notifications are not supported in this browser.
          </p>
        ) : permission === 'denied' ? (
          <p className="text-xs text-amber-500/80 bg-amber-500/10 rounded-xl p-3">
            Notifications are blocked. Enable them in your browser settings, then reload.
          </p>
        ) : subscribed ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 text-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              Notifications active
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleTestNotification}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-[#242424] text-[#aaa] active:scale-95 transition-transform"
              >
                Send test
              </button>
              <button
                onClick={handleUnsubscribe}
                disabled={subscribing}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-red-500/10 text-red-400 active:scale-95 transition-transform disabled:opacity-40"
              >
                Disable
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={handleSubscribe}
            disabled={subscribing}
            className="w-full py-3 rounded-xl text-sm font-semibold bg-white text-[#0f0f0f] active:scale-95 transition-transform disabled:opacity-40"
          >
            {subscribing ? 'Enabling...' : 'Enable Notifications'}
          </button>
        )}

        {notification && (
          <p className="text-xs mt-3 text-[#aaa] bg-[#222] rounded-xl px-3 py-2">{notification}</p>
        )}
      </section>

      {/* Category preferences */}
      <section className="bg-[#1a1a1a] rounded-2xl p-5 mb-4 border border-white/5">
        <div className="flex items-start gap-3 mb-4">
          <div className="text-2xl">🎯</div>
          <div>
            <h2 className="font-semibold text-white">Categories</h2>
            <p className="text-xs text-[#666] mt-0.5">Choose what you want to learn about</p>
          </div>
        </div>
        <div className="space-y-2">
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const enabled = enabledCategories.has(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className="w-full flex items-center justify-between p-3 rounded-xl transition-all active:scale-[0.98]"
                style={{ background: enabled ? `${meta.color}18` : '#1a1a1a', border: `1px solid ${enabled ? meta.color + '44' : '#2a2a2a'}` }}
              >
                <div className="flex items-center gap-2.5">
                  <span>{meta.emoji}</span>
                  <span className="text-sm font-medium" style={{ color: enabled ? meta.color : '#666' }}>
                    {meta.label}
                  </span>
                </div>
                <div
                  className="w-10 h-5 rounded-full transition-all duration-200 relative"
                  style={{ background: enabled ? meta.color : '#2a2a2a' }}
                >
                  <div
                    className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200"
                    style={{ left: enabled ? 20 : 2 }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* App info */}
      <section className="bg-[#1a1a1a] rounded-2xl p-5 border border-white/5">
        <div className="flex items-start gap-3">
          <div className="text-2xl">🐦</div>
          <div>
            <h2 className="font-semibold text-white">About Berd</h2>
            <p className="text-xs text-[#666] mt-1 leading-relaxed">
              Personalized daily knowledge bites powered by Claude AI.
              Built for semi-pro soccer players, DJs, poker players, and lifelong learners.
            </p>
            <p className="text-xs text-[#444] mt-2">v0.1.0</p>
          </div>
        </div>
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
