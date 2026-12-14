import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, Keyboard, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function QRScannerModal({
  isOpen,
  onClose,
  onScanSuccess,
  title = 'Scan Passenger QR Pass',
}) {
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const qrRegionId = 'pilago-qr-reader';
  const html5QrCodeRef = useRef(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Success Audio Beep
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(
        1200,
        audioCtx.currentTime + 0.15,
      );
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.2);
    } catch (e) {
      console.warn('Audio feedback failed', e);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      setManualCode('');
      setCameraError('');
      setSuccessMessage('');
      return;
    }

    const previouslyFocused = document.activeElement;
    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    startScanner();

    return () => {
      stopScanner();
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
    // Scanner start/stop functions are defined below and intentionally share this modal lifecycle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, onClose]);

  const startScanner = async () => {
    setCameraError('');
    try {
      // Small delay to ensure modal DOM is mounted
      setTimeout(async () => {
        const qrContainer = document.getElementById(qrRegionId);
        if (!qrContainer) return;

        const html5QrCode = new Html5Qrcode(qrRegionId);
        html5QrCodeRef.current = html5QrCode;

        const config = {
          fps: 10,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1.0,
        };

        try {
          await html5QrCode.start(
            { facingMode: 'environment' }, // Prefer back camera on mobile
            config,
            (decodedText) => {
              handleDecoded(decodedText);
            },
            () => {
              // Frame parse failure, normal while scanning
            },
          );
        } catch (err) {
          console.warn('Camera start error:', err);
          setCameraError(
            'Camera access unavailable. You can enter the ticket code manually below.',
          );
        }
      }, 200);
    } catch (e) {
      setCameraError('Unable to initialize scanner.');
    }
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current) {
      try {
        if (html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
        await html5QrCodeRef.current.clear();
      } catch (e) {
        console.warn('Scanner stop error:', e);
      }
      html5QrCodeRef.current = null;
    }
  };

  const handleDecoded = async (text) => {
    playBeep();
    setSuccessMessage('QR Scanned successfully!');
    if (onScanSuccess) {
      await onScanSuccess(text);
    }
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    playBeep();
    onScanSuccess(manualCode.trim());
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-scanner-title"
        className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 relative"
      >
        <button
          ref={closeButtonRef}
          type="button"
          aria-label="Close QR scanner"
          onClick={onClose}
          className="absolute top-4 right-4 min-h-12 min-w-12 flex items-center justify-center text-gray-600 hover:text-gray-900 rounded-full hover:bg-gray-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-4">
          <div className="w-10 h-10 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mx-auto mb-2">
            <Camera className="w-5 h-5" />
          </div>
          <h3
            id="qr-scanner-title"
            className="text-lg font-extrabold text-brand-900"
          >
            {title}
          </h3>
          <p className="text-xs text-gray-500">
            Scan passenger pass to verify fare and confirm boarding.
          </p>
        </div>

        {/* Live Camera Viewfinder */}
        <div className="relative rounded-2xl overflow-hidden bg-gray-950 min-h-[240px] flex items-center justify-center border border-gray-200 shadow-inner">
          <div id={qrRegionId} className="w-full h-full" />
          {successMessage && (
            <div className="absolute inset-0 bg-emerald-600/90 flex flex-col items-center justify-center text-white z-10 animate-in fade-in">
              <CheckCircle2 className="w-12 h-12 mb-2 animate-in zoom-in-95 duration-200 motion-reduce:animate-none" />
              <span className="font-extrabold text-sm">{successMessage}</span>
            </div>
          )}
        </div>

        {cameraError && (
          <div className="mt-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3 rounded-xl flex items-start space-x-1.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <span>{cameraError}</span>
          </div>
        )}

        {/* Manual Code Fallback */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <label
            htmlFor="manual-ticket-code"
            className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-2 text-center flex items-center justify-center"
          >
            <Keyboard className="w-3.5 h-3.5 mr-1" /> Or Enter Ticket Token
            Manually
          </label>
          <form onSubmit={handleManualSubmit} className="flex space-x-2">
            <input
              id="manual-ticket-code"
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="e.g. TKT-71844F256351"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-sm"
            >
              Verify
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
