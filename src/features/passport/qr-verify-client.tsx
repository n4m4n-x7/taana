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
    <div className="space-y-7">
      {/* Compact Horizontal Verification Strip — keeps result prominently above the fold */}
      <div className="space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupCode(code, "MANUAL");
          }}
          className="flex flex-col sm:flex-row sm:items-end gap-4"
        >
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="passport-id-input">Craft Passport ID</Label>
            <Input
              id="passport-id-input"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g., LKO-CHK-2026-0042"
              className="font-mono text-base h-11"
            />
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Button type="submit" disabled={loading || !code.trim()} size="lg">
              <Search className="h-4 w-4" strokeWidth={1.6} />
              {loading ? "Checking…" : "Check passport"}
            </Button>
            {cameraActive ? (
              <Button type="button" variant="outline" size="lg" onClick={stopCamera}>
                <CameraOff className="h-4 w-4" strokeWidth={1.5} />
                <span className="hidden sm:inline">Stop</span>
              </Button>
            ) : (
              <Button type="button" variant="outline" size="lg" onClick={startCamera} aria-label="Scan QR with camera">
                <Camera className="h-4 w-4" strokeWidth={1.5} />
                <span className="hidden sm:inline">Scan QR</span>
              </Button>
            )}
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] pt-1">
          <span className="text-subdued">Try sample IDs:</span>
          {[
            { id: "LKO-CHK-2026-0042", label: "Reviewed" },
            { id: "LKO-CHK-2026-0043", label: "Verified" },
            { id: "LKO-CHK-2026-0045", label: "Self-declared" },
            { id: "LKO-CHK-2026-0099", label: "Revoked" },
            { id: "UNKNOWN-TAG-999", label: "Unknown" },
          ].map((s) => {
            const isCurrent = code.trim().toUpperCase() === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setCode(s.id);
                  lookupCode(s.id, "MANUAL");
                }}
                className={`inline-flex items-baseline gap-1 pb-0.5 border-b transition-colors cursor-pointer ${
                  isCurrent
                    ? "border-ink text-ink font-medium"
                    : "border-border-stone text-charcoal hover:border-ink hover:text-ink"
                }`}
              >
                <span className="font-mono">{s.id}</span>
                <span className="text-subdued">({s.label})</span>
              </button>
            );
          })}
        </div>

        {cameraActive && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center pt-2 border-t border-border-stone">
            <div className="md:col-span-5 overflow-hidden bg-ink aspect-[4/3]">
              <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
            </div>
            <div className="md:col-span-7 space-y-2 text-xs text-subdued">
              <p className="text-ink font-medium">Camera scanner active</p>
              <p className="leading-relaxed">Point at a TAANA woven QR hangtag. Frames stay on your device; only the decoded identifier is sent for verification.</p>
            </div>
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}

        {cameraError && (
          <p className="text-xs text-terracotta border-l-2 border-terracotta pl-3 py-0.5" role="alert">
            {cameraError}
          </p>
        )}
      </div>

      {error && (
        <p className="text-sm text-terracotta border-l-2 border-terracotta pl-4 py-1.5" role="alert">
          {error}
        </p>
      )}

      {/* Specimen-Grade Result Panel — visible immediately above the fold */}
      {result && (
        <div
          role="region"
          aria-label="Verification result"
          className={`border-t-2 pt-6 pb-8 border-b border-b-border-stone space-y-6 ${
            !result.found || result.passport?.isRevoked
              ? "border-t-terracotta"
              : "border-t-forest"
          }`}
        >
          {!result.found ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-terracotta shrink-0" strokeWidth={1.6} />
                  <TrustBadge status="UNKNOWN" />
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
                  No matching Craft Passport
                </h2>
                <p className="font-mono text-xs text-subdued">{result.publicId}</p>
                <p className="text-sm text-charcoal/85 max-w-xl leading-relaxed pt-1">
                  {result.message}
                </p>
              </div>
              <div className="lg:col-span-5 lg:border-l lg:border-border-stone lg:pl-8">
                <SuspiciousReportForm publicId={result.publicId} />
              </div>
            </div>
          ) : result.passport ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    {result.passport.isRevoked ? (
                      <AlertTriangle className="h-4 w-4 text-terracotta shrink-0" strokeWidth={1.6} />
                    ) : (
                      <ShieldCheck className="h-4 w-4 text-forest shrink-0" strokeWidth={1.6} />
                    )}
                    <TrustBadge status={result.passport.trustStatus} />
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl text-ink leading-[1.06]">
                    {result.passport.productNameEn}
                  </h2>
                  <p className="font-mono text-xs text-forest">{result.passport.publicId}</p>
                </div>
                <Button asChild size="lg" variant={result.passport.isRevoked ? "outline" : "default"}>
                  <Link href={`/passport/${encodeURIComponent(result.passport.publicId)}`}>
                    Open full Craft Passport
                  </Link>
                </Button>
              </div>

              {result.passport.isRevoked && (
                <p className="text-sm text-terracotta border-l-2 border-terracotta pl-3.5 py-0.5 font-medium">
                  Revoked: {result.passport.revokedReason || "This identifier has been deactivated."}
                </p>
              )}

              <dl className="grid grid-cols-1 sm:grid-cols-4 gap-5 border-t border-b border-border-stone py-5 text-sm">
                <div>
                  <dt className="text-xs text-subdued">Craft &amp; district</dt>
                  <dd className="text-ink mt-1">{result.passport.craftNameSnapshot} · {result.passport.districtNameSnapshot}</dd>
                </div>
                <div>
                  <dt className="text-xs text-subdued">Workshop</dt>
                  <dd className="text-ink mt-1">{result.passport.workshopNameEn}</dd>
                </div>
                <div>
                  <dt className="text-xs text-subdued">Maker (consented)</dt>
                  <dd className="text-ink mt-1">{result.passport.makerPublicNameSnapshot}</dd>
                </div>
                <div>
                  <dt className="text-xs text-subdued">Hash-chain integrity</dt>
                  <dd className={`mt-1 font-medium tabular-nums ${result.integrity?.intact ? "text-forest" : "text-terracotta"}`}>
                    {result.integrity?.intact
                      ? `Intact (${result.integrity.checkedCount} events)`
                      : "Warning — check log"}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-[11px] text-subdued max-w-md leading-relaxed">
                  Verification reflects recorded database state and SHA-256 event chaining—distinct from statutory GI certification.
                </p>
                <SuspiciousReportForm publicId={result.passport.publicId} />
              </div>
            </div>
          ) : null}
        </div>
      )}

      {!result && !error && (
        <div className="border-t border-border-stone pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-subdued">
          <div className="space-y-1">
            <p className="text-ink font-medium">1. Enter or scan tag ID</p>
            <p className="leading-relaxed">Use the code printed under a TAANA hangtag QR or toggle the device camera.</p>
          </div>
          <div className="space-y-1">
            <p className="text-ink font-medium">2. Inspect honest trust tier</p>
            <p className="leading-relaxed">Self-declared, cooperative reviewed, independently verified, revoked, and unknown are separated.</p>
          </div>
          <div className="space-y-1">
            <p className="text-ink font-medium">3. Report discrepancies</p>
            <p className="leading-relaxed">Flag suspicious or duplicated codes straight to the cooperative review desk.</p>
          </div>
        </div>
      )}
    </div>
  );
}
