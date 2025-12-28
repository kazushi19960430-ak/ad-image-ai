import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getUserCredits } from "@/lib/db/credits";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "認証が必要です" },
        { status: 401 }
      );
    }

    const credits = await getUserCredits(session.user.id);

    return NextResponse.json({ credits });
  } catch (error) {
    console.error("Failed to get credits:", error);
    return NextResponse.json(
      { error: "クレジット情報の取得に失敗しました" },
      { status: 500 }
    );
  }
}

