import { getDbClient } from "./client";

export async function getUserCredits(userId: string): Promise<number> {
  const client = getDbClient();
  try {
    const result = await client.execute({
      sql: "SELECT credits FROM users WHERE id = ?",
      args: [userId],
    });
    
    if (result.rows.length === 0) {
      return 0;
    }
    
    return (result.rows[0].credits as number) ?? 0;
  } catch (error) {
    console.error("Failed to get user credits:", error);
    return 0;
  }
}

export async function consumeCredits(
  userId: string,
  amount: number = 1
): Promise<boolean> {
  const client = getDbClient();
  try {
    // トランザクション的な処理: 現在のクレジットを確認し、十分であれば消費
    const currentCredits = await getUserCredits(userId);
    
    if (currentCredits < amount) {
      return false;
    }
    
    await client.execute({
      sql: "UPDATE users SET credits = credits - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND credits >= ?",
      args: [amount, userId, amount],
    });
    
    return true;
  } catch (error) {
    console.error("Failed to consume credits:", error);
    return false;
  }
}

export async function addCredits(
  userId: string,
  amount: number
): Promise<boolean> {
  const client = getDbClient();
  try {
    await client.execute({
      sql: "UPDATE users SET credits = credits + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      args: [amount, userId],
    });
    
    return true;
  } catch (error) {
    console.error("Failed to add credits:", error);
    return false;
  }
}

