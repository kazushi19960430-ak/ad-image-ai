import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { polar, PRODUCT_IDS } from "@/lib/polar/client";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "認証が必要です" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { productType } = body;

    // 商品IDを決定
    let productId: string;
    switch (productType) {
      case "subscription":
        productId = PRODUCT_IDS.SUBSCRIPTION_MONTHLY;
        break;
      case "credits_10":
        productId = PRODUCT_IDS.CREDITS_10;
        break;
      case "credits_50":
        productId = PRODUCT_IDS.CREDITS_50;
        break;
      default:
        return NextResponse.json(
          { error: "無効な商品タイプです" },
          { status: 400 }
        );
    }

    if (!productId) {
      return NextResponse.json(
        { error: "商品が設定されていません" },
        { status: 500 }
      );
    }

    // Polarチェックアウトセッションを作成
    const checkout = await polar.checkouts.create({
      products: [productId],
      successUrl: `${process.env.NEXTAUTH_URL}/dashboard?payment=success`,
      customerEmail: session.user.email || undefined,
      metadata: {
        userId: session.user.id,
        productType,
      },
    });

    return NextResponse.json({
      checkoutUrl: checkout.url,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "チェックアウトの作成に失敗しました" },
      { status: 500 }
    );
  }
}

