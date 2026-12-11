import React, { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { HackLabMark } from './Logo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    promptListeners.forEach((fn) => fn());
  });
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
    window.innerWidth < 768;
}

export function usePwaInstall() {
  const [canPrompt, setCanPrompt] = useState<boolean>(() => Boolean(globalDeferredPrompt));
  const [installed, setInstalled] = useState<boolean>(() => isStandaloneMode());
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  const isIos = isIosDevice();
  const isMobile = isMobileViewport();

  useEffect(() => {
    const sync = () => setCanPrompt(Boolean(globalDeferredPrompt));
    promptListeners.add(sync);

    const onInstalled = () => {
      globalDeferredPrompt = null;
      setCanPrompt(false);
      setInstalled(true);
    };
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      promptListeners.delete(sync);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const triggerInstall = async () => {
    if (globalDeferredPrompt) {
      await globalDeferredPrompt.prompt();
      const choice = await globalDeferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        globalDeferredPrompt = null;
        setCanPrompt(false);
        setInstalled(true);
      }
      return;
    }

    if (isIos) {
      setIosGuideOpen(true);
      return;
    }

    setIosGuideOpen(true);
  };

  return {
    installed,
    canInstall: !installed && (canPrompt || isIos || isMobile),
    hasNativePrompt: canPrompt,
    isIos,
    iosGuideOpen,
    setIosGuideOpen,
    triggerInstall,
  };
}

export const PwaInstallBanner: React.FC = () => {
  const { installed, canInstall, isIos, iosGuideOpen, setIosGuideOpen, triggerInstall } =
    usePwaInstall();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('hacklab_pwa_dismissed') === '1';
    } catch {
      return false;
    }
  });

  if (installed || !canInstall) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('hacklab_pwa_dismissed', '1');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <>
      {/* Mobile-only floating Install as App banner */}
      {!dismissed && (
        <div className="md:hidden fixed bottom-4 left-3 right-3 z-50 animate-in slide-in-from-bottom-4 duration-300">
          <div className="keep-dark rounded-2xl border border-white/15 bg-[#0B0D14]/95 backdrop-blur-xl p-3.5 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9),0_0_24px_-6px_rgba(0,102,255,0.4)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#050507] border border-white/15 flex items-center justify-center shrink-0">
                <HackLabMark className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">HackLab App</p>
                <p className="text-[11px] text-zinc-400 truncate">
                  Quick access to ID Card &amp; Portal
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={triggerInstall}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-[0_0_16px_-4px_rgba(0,102,255,0.6)] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install as App</span>
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Dismiss install prompt"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fallback / iOS Safari Install Guide Modal */}
      {iosGuideOpen && (
        <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="keep-dark w-full max-w-sm rounded-2xl border border-white/15 bg-[#0B0D14] p-5 text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#38BDF8]" />
                <h3 className="text-sm font-bold">Install HackLab as App</h3>
              </div>
              <button
                type="button"
                onClick={() => setIosGuideOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIos ? (
              <ol className="space-y-2.5 text-xs text-zinc-300">
                <li className="flex items-start gap-2">
                  <span className="font-mono text-[#38BDF8] font-bold">1.</span>
                  <span>
                    Tap the <strong className="text-white inline-flex items-center gap-1">Share <Share className="w-3 h-3 inline" /></strong> button in Safari&apos;s bottom bar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono text-[#38BDF8] font-bold">2.</span>
                  <span>
                    Scroll down and tap <strong className="text-white">&quot;Add to Home Screen&quot;</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs text-zinc-300">
                <li className="flex items-start gap-2">
                  <span className="font-mono text-[#38BDF8] font-bold">1.</span>
                  <span>
                    Open your browser menu (<strong className="text-white">⋮</strong> in Chrome).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono text-[#38BDF8] font-bold">2.</span>
                  <span>
                    Tap <strong className="text-white">&quot;Install app&quot;</strong> or <strong className="text-white">&quot;Add to Home screen&quot;</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setIosGuideOpen(false)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
