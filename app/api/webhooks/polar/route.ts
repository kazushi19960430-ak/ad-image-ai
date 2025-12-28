import { NextRequest, NextResponse } from "next/server";
import { Webhooks } from "@polar-sh/sdk/webhooks";
import { addCredits } from "@/lib/db/credits";
import { getDbClient } from "@/lib/db/client";
import { generateId } from "@/lib/utils/id";
import { CREDITS_MAPPING } from "@/lib/polar/client";

const webhooks = new Webhooks({
  webhookSecret: process.env.POLAR_WEBHOOK_SECRET || "",
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const headers: Record<string, string> = {};
    request.headers.forEach((value, key) => {
      headers[key] = value;
    });

    // Webhook署名を検証
    const event = webhooks.verify(body, headers);

    console.log("Polar webhook received:", event.type);

    switch (event.type) {
      case "checkout.created":
        // チェックアウト作成時（必要に応じて処理）
        break;

      case "checkout.updated":
        // チェックアウト更新時
        if (event.data.status === "succeeded") {
          await handleSuccessfulPayment(event.data);
        }
        break;

      case "subscription.created":
      case "subscription.updated":
        // サブスクリプション作成/更新時
        await handleSubscriptionUpdate(event.data);
        break;

      case "subscription.canceled":
        // サブスクリプションキャンセル時
        await handleSubscriptionCanceled(event.data);
        break;

      default:
        console.log("Unhandled webhook event:", event.type);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook処理に失敗しました" },
      { status: 400 }
    );
  }
}

async function handleSuccessfulPayment(data: {
  productId?: string;
  metadata?: Record<string, string>;
  amount?: number;
  currency?: string;
  id?: string;
}) {
  const userId = data.metadata?.userId;
  const productId = data.productId;

  if (!userId || !productId) {
    console.error("Missing userId or productId in payment data");
    return;
  }

  // 付与するクレジット数を取得
  const creditsToAdd = CREDITS_MAPPING[productId] || 0;
  if (creditsToAdd === 0) {
    console.error("Unknown productId:", productId);
    return;
  }

  // クレジットを付与
  await addCredits(userId, creditsToAdd);

  // 決済履歴を保存
  const client = getDbClient();
  await client.execute({
    sql: `
      INSERT INTO payments (id, user_id, polar_payment_id, amount, currency, payment_type, credits_granted, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      generateId("pay_"),
      userId,
      data.id || null,
      data.amount || 0,
      data.currency || "JPY",
      data.metadata?.productType === "subscription" ? "subscription" : "one_time",
      creditsToAdd,
      "completed",
    ],
  });

  console.log(`Added ${creditsToAdd} credits to user ${userId}`);
}

async function handleSubscriptionUpdate(data: {
  customerId?: string;
  status?: string;
  currentPeriodEnd?: string;
  metadata?: Record<string, string>;
}) {
  const userId = data.metadata?.userId || data.customerId;
  if (!userId) return;

  const client = getDbClient();

  if (data.status === "active") {
    await client.execute({
      sql: `
        UPDATE users 
        SET subscription_status = 'active',
            subscription_end_date = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
      args: [data.currentPeriodEnd || null, userId],
    });
  }
}

async function handleSubscriptionCanceled(data: {
  customerId?: string;
  metadata?: Record<string, string>;
}) {
  const userId = data.metadata?.userId || data.customerId;
  if (!userId) return;

  const client = getDbClient();
  await client.execute({
    sql: `
      UPDATE users 
      SET subscription_status = 'cancelled',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    args: [userId],
  });
}

