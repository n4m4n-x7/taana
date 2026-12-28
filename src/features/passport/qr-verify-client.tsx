"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import jsQR from "jsqr";
import { Camera, CameraOff, Search, ShieldCheck, AlertTriangle, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { TrustBadge } from "@/components/ui/trust-badge";
import { SuspiciousReportForm } from "@/features/passport/suspicious-report-form";
import type { TrustStatus } from "@/lib/provenance";

interface VerifyResponse {
  found: boolean;
  publicId: string;
  outcome: string;
  message?: string;
  eventCount?: number;
  integrity?: { intact: boolean; checkedCount: number };
  passport?: {
    publicId: string;
    productNameEn: string;
    craftNameSnapshot: string;
    districtNameSnapshot: string;
    makerPublicNameSnapshot: string;
    workshopNameEn: string;
    trustStatus: TrustStatus;
    isRevoked: boolean;
    revokedReason: string | null;
  };
}

export function QrVerifyClient() {
  const sp = useSearchParams();
  const initialCode = sp.get("code") ?? "";
  const [code, setCode] = React.useState(initialCode);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<VerifyResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [cameraActive, setCameraActive] = React.useState(false);
  const [cameraError, setCameraError] = React.useState<string | null>(null);

  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  const lookupCode = React.useCallback(async (raw: string, method: "MANUAL" | "CAMERA" = "MANUAL") => {
    if (!raw.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/verify?code=${encodeURIComponent(raw.trim())}&method=${method}`);
      const data = (await res.json()) as VerifyResponse & { error?: string };
      if (!res.ok) {
        setError(data.error || "Verification request failed.");
        return;
      }
      setResult(data);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!initialCode.trim()) return;
    let cancelled = false;
    fetch(`/api/verify?code=${encodeURIComponent(initialCode.trim())}&method=MANUAL`)
      .then(async (res) => {
        const data = (await res.json()) as VerifyResponse & { error?: string };
        if (cancelled) return;
        if (!res.ok) setError(data.error || "Verification request failed.");
        else setResult(data);
      })
      .catch(() => {
        if (!cancelled) setError("Could not reach verification endpoint.");
      });
    return () => {
      cancelled = true;
    };
  }, [initialCode]);

  const stopCamera = React.useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  React.useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  async function startCamera() {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported in this browser. Use manual ID entry below.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
          scanFrameLoop();
        }
      }, 100);
    } catch {
      setCameraError("Camera permission denied or unavailable. Enter the passport ID manually below.");
    }
  }

  function scanFrameLoop() {
    if (!videoRef.current || !canvasRef.current || !streamRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const qr = jsQR(imageData.data, imageData.width, imageData.height);
        if (qr?.data) {
          stopCamera();
          setCode(qr.data);
          lookupCode(qr.data, "CAMERA");
          return;
        }
      }
    }
    requestAnimationFrame(scanFrameLoop);
  }

  return (
    <div className="space-y-8">
      {/* Scanner & Manual Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-[10px] border border-border-stone bg-white p-6 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl sm:text-3xl text-ink">Manual ID entry</h2>
            <p className="text-xs text-subdued">
              Enter the identifier printed beneath a TAANA hangtag QR code.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookupCode(code, "MANUAL");
            }}
            className="space-y-3"
          >
            <div className="space-y-1.5">
              <Label htmlFor="passport-id-input">Craft Passport ID</Label>
              <Input
                id="passport-id-input"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g., LKO-CHK-2026-0042"
                className="font-mono"
              />
            </div>
            <Button type="submit" disabled={loading || !code.trim()} className="w-full">
              <Search className="h-4 w-4" />
              {loading ? "Checking record…" : "Check Craft Passport"}
            </Button>
          </form>

          <div className="border-t border-border-stone pt-4 space-y-2">
            <p className="text-[11px] font-medium text-subdued uppercase tracking-[0.06em]">
              Try sample identifiers
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "LKO-CHK-2026-0042", label: "Reviewed" },
                { id: "LKO-CHK-2026-0043", label: "Verified" },
                { id: "LKO-CHK-2026-0045", label: "Self-declared" },
                { id: "LKO-CHK-2026-0099", label: "Revoked" },
                { id: "UNKNOWN-TAG-999", label: "Unknown" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setCode(s.id);
                    lookupCode(s.id, "MANUAL");
                  }}
                  className="text-[11px] rounded-[6px] border border-border-stone bg-ivory hover:border-forest px-2.5 py-1.5 text-charcoal cursor-pointer"
                >
                  <span className="font-mono font-medium">{s.id}</span>{" "}
                  <span className="text-subdued">({s.label})</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Camera Scanner */}
        <div className="lg:col-span-6 rounded-[10px] border border-border-stone bg-white p-6 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl sm:text-3xl text-ink">Camera QR scan</h2>
            <p className="text-xs text-subdued">
              Scan directly from your mobile camera. Frames stay on your device; only the decoded ID is sent to verify.
            </p>
          </div>
          {cameraActive ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-[8px] border border-forest bg-ink aspect-[4/3]">
                <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
              </div>
              <canvas ref={canvasRef} className="hidden" />
              <Button variant="outline" onClick={stopCamera} className="w-full">
                <CameraOff className="h-4 w-4" /> Stop camera
              </Button>
            </div>
          ) : (
            <div className="rounded-[8px] border border-dashed border-border-stone bg-linen/45 p-8 text-center space-y-4">
              <Camera className="h-8 w-8 text-forest mx-auto" strokeWidth={1.4} />
              <p className="text-xs text-subdued max-w-xs mx-auto">
                Requires camera permission. If unavailable on desktop, use manual ID entry or sample chips.
              </p>
              <Button type="button" variant="outline" onClick={startCamera}>
                Start camera scanner
              </Button>
            </div>
          )}
          {cameraError && (
            <p className="text-xs text-terracotta" role="alert">
              {cameraError}
            </p>
          )}
        </div>
      </div>

      {error && (
        <p className="text-sm text-terracotta rounded-[8px] border border-terracotta/30 bg-terracotta/10 p-4" role="alert">
          {error}
        </p>
      )}

      {/* Result Card */}
      {result && (
        <div
          role="region"
          aria-label="Verification result"
          className={`rounded-[10px] border p-6 sm:p-8 space-y-5 ${
            !result.found || result.passport?.isRevoked
              ? "border-terracotta/40 bg-terracotta/5"
              : "border-forest/30 bg-white"
          }`}
        >
          {!result.found ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <HelpCircle className="h-6 w-6 text-terracotta shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <TrustBadge status="UNKNOWN" />
                  <h3 className="font-serif text-3xl text-ink pt-1">No matching Craft Passport</h3>
                  <p className="font-mono text-xs text-subdued">{result.publicId}</p>
                  <p className="text-sm text-charcoal/85 max-w-xl leading-relaxed pt-1">
                    {result.message}
                  </p>
                </div>
              </div>
              <SuspiciousReportForm publicId={result.publicId} />
            </div>
          ) : result.passport ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <TrustBadge status={result.passport.trustStatus} />
                  <h3 className="font-serif text-3xl sm:text-4xl text-ink">
                    {result.passport.productNameEn}
                  </h3>
                  <p className="font-mono text-xs font-semibold text-forest">{result.passport.publicId}</p>
                </div>
                {result.passport.isRevoked ? (
                  <AlertTriangle className="h-7 w-7 text-terracotta shrink-0" />
                ) : (
                  <ShieldCheck className="h-7 w-7 text-forest shrink-0" />
                )}
              </div>

              {result.passport.isRevoked && (
                <p className="text-sm text-terracotta font-medium">
                  Revoked: {result.passport.revokedReason || "This identifier is deactivated."}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-b border-border-stone py-4 text-sm">
                <div>
                  <span className="text-xs text-subdued block">Workshop</span>
                  <span className="font-medium text-ink">{result.passport.workshopNameEn}</span>
                </div>
                <div>
                  <span className="text-xs text-subdued block">Maker (consented)</span>
                  <span className="font-medium text-ink">{result.passport.makerPublicNameSnapshot}</span>
                </div>
                <div>
                  <span className="text-xs text-subdued block">Hash-chain integrity</span>
                  <span className={`font-medium ${result.integrity?.intact ? "text-forest" : "text-terracotta"}`}>
                    {result.integrity?.intact
                      ? `Intact (${result.integrity.checkedCount} events)`
                      : "Warning — check log"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <Button asChild>
                  <Link href={`/passport/${encodeURIComponent(result.passport.publicId)}`}>
                    Open full Craft Passport timeline
                  </Link>
                </Button>
                <SuspiciousReportForm publicId={result.passport.publicId} />
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
