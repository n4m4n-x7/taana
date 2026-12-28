import { NextRequest, NextResponse } from "next/server";
import { generatePassportQrPngBuffer, generatePassportQrSvg } from "@/lib/qr";
import { getPublicPassport } from "@/server/queries";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ publicId: string }> }
) {
  const { publicId } = await context.params;
  const record = await getPublicPassport(publicId);
  if (!record) {
    return NextResponse.json({ error: "Craft Passport not found." }, { status: 404 });
  }

  const fmt = req.nextUrl.searchParams.get("format") === "png" ? "png" : "svg";
  const download = req.nextUrl.searchParams.get("download") === "true";
  const cleanId = record.passport.publicId;

  if (fmt === "png") {
    const png = await generatePassportQrPngBuffer(cleanId);
    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600",
        ...(download ? { "Content-Disposition": `attachment; filename="taana-${cleanId}.png"` } : {}),
      },
    });
  }

  const svg = await generatePassportQrSvg(cleanId);
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      ...(download ? { "Content-Disposition": `attachment; filename="taana-${cleanId}.svg"` } : {}),
    },
  });
}
