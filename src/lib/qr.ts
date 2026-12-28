import QRCode from "qrcode";
import { getAppBaseUrl } from "./config";

export function buildPassportUrl(publicId: string): string {
  const base = getAppBaseUrl();
  return `${base}/passport/${encodeURIComponent(publicId.trim().toUpperCase())}`;
}

export async function generatePassportQrSvg(publicId: string): Promise<string> {
  const url = buildPassportUrl(publicId);
  return QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 320,
    color: {
      dark: "#172D27",
      light: "#FFFFFF",
    },
  });
}

export async function generatePassportQrDataUrl(publicId: string): Promise<string> {
  const url = buildPassportUrl(publicId);
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 480,
    color: {
      dark: "#172D27",
      light: "#FFFFFF",
    },
  });
}

export async function generatePassportQrPngBuffer(publicId: string): Promise<Buffer> {
  const url = buildPassportUrl(publicId);
  return QRCode.toBuffer(url, {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 600,
    color: {
      dark: "#172D27",
      light: "#FFFFFF",
    },
  });
}
