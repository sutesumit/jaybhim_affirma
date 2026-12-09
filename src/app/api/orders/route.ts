import { requireAuthenticatedUser } from "@/lib/auth/route-guards";
import { getServerSupabase } from "@/lib/supabase";
import { getContainer, ORDER_REPOSITORY } from "@/lib/di";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { user, response } = await requireAuthenticatedUser();
    if (response) return response;

    const { searchParams } = new URL(request.url);
    const imageFilename = searchParams.get("image_filename");

    if (!imageFilename) {
      return NextResponse.json(
        { success: false, error: "image_filename is required." },
        { status: 400 },
      );
    }

    const supabase = await getServerSupabase(user.accessToken);

    const orderRepository = getContainer().resolve(ORDER_REPOSITORY);
    const allResult = await orderRepository.findAllByUserAndImage(
      supabase,
      user.id,
      imageFilename,
    );

    if (allResult.error) {
      console.error("[GET /api/orders] Query failed:", allResult.error);
      return NextResponse.json(
        { success: false, error: "Failed to fetch orders." },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, orders: allResult.data });
  } catch (error: unknown) {
    console.error("[GET /api/orders] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
