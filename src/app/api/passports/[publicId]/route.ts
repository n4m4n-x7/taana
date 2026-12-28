import { NextRequest, NextResponse } from "next/server";
import { getPublicPassport } from "@/server/queries";
import { buildPassportUrl } from "@/lib/qr";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ publicId: string }> }
) {
  const { publicId } = await context.params;
  const result = await getPublicPassport(publicId);
  if (!result) {
    return NextResponse.json(
      {
        found: false,
        outcome: "UNKNOWN",
        message: "No Craft Passport matches this identifier.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    found: true,
    verifyUrl: buildPassportUrl(result.passport.publicId),
    ...result,
  });
}
