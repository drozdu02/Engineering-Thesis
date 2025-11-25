'use client';

import { useState, useEffect } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState<boolean>(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Sprawdź czy aplikacja jest już zainstalowana
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setShowInstallPrompt(false);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async (): Promise<void> => {
    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('PWA została zainstalowana');
    }

    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  const handleDismiss = (): void => {
    setShowInstallPrompt(false);
    // Zapisz w localStorage, żeby nie pokazywać przez jakiś czas
    localStorage.setItem('installPromptDismissed', Date.now().toString());
  };

  if (!showInstallPrompt) return null;

  return (
    <div className="fixed bottom-5 left-5 right-5 z-[9998] flex items-center justify-between gap-4 rounded-lg bg-gray-900 p-4 text-white shadow-2xl">
      <div className="flex-1">
        <strong className="block text-base">Zainstaluj aplikację</strong>
        <p className="mt-1 text-sm opacity-90">
          Dodaj do ekranu głównego dla szybszego dostępu
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleDismiss}
          className="rounded border border-white bg-transparent px-4 py-2 text-sm font-medium transition-colors hover:bg-white/10"
        >
          Później
        </button>
        <button
          onClick={handleInstallClick}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium transition-colors hover:bg-blue-700"
        >
          Zainstaluj
        </button>
      </div>
    </div>
  );
}