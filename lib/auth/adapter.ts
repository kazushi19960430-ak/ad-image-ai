import { Adapter, AdapterAccount, AdapterSession, AdapterUser, VerificationToken } from "next-auth/adapters";
import { getDbClient } from "../db/client";
import { generateId } from "../utils/id";

/**
 * Turso用のNextAuthアダプター
 */
export function TursoAdapter(): Adapter {
  const db = getDbClient();

  return {
    async createUser(user: Omit<AdapterUser, "id">): Promise<AdapterUser> {
      const id = generateId();
      await db.execute({
        sql: `INSERT INTO users (id, email, name, image, google_id, credits) VALUES (?, ?, ?, ?, ?, ?)`,
        args: [id, user.email, user.name || null, user.image || null, null, 5],
      });

      return {
        id,
        email: user.email,
        emailVerified: user.emailVerified || null,
        name: user.name || null,
        image: user.image || null,
      };
    },

    async getUser(id: string): Promise<AdapterUser | null> {
      const result = await db.execute({
        sql: `SELECT id, email, name, image FROM users WHERE id = ?`,
        args: [id],
      });

      if (result.rows.length === 0) return null;

      const row = result.rows[0];
      return {
        id: row.id as string,
        email: row.email as string,
        emailVerified: null,
        name: row.name as string | null,
        image: row.image as string | null,
      };
    },

    async getUserByEmail(email: string): Promise<AdapterUser | null> {
      const result = await db.execute({
        sql: `SELECT id, email, name, image FROM users WHERE email = ?`,
        args: [email],
      });

      if (result.rows.length === 0) return null;

      const row = result.rows[0];
      return {
        id: row.id as string,
        email: row.email as string,
        emailVerified: null,
        name: row.name as string | null,
        image: row.image as string | null,
      };
    },

    async getUserByAccount({ providerAccountId, provider }: Pick<AdapterAccount, "provider" | "providerAccountId">): Promise<AdapterUser | null> {
      const result = await db.execute({
        sql: `SELECT u.id, u.email, u.name, u.image 
              FROM users u 
              JOIN accounts a ON u.id = a.user_id 
              WHERE a.provider = ? AND a.provider_account_id = ?`,
        args: [provider, providerAccountId],
      });

      if (result.rows.length === 0) return null;

      const row = result.rows[0];
      return {
        id: row.id as string,
        email: row.email as string,
        emailVerified: null,
        name: row.name as string | null,
        image: row.image as string | null,
      };
    },

    async updateUser(user: Partial<AdapterUser> & Pick<AdapterUser, "id">): Promise<AdapterUser> {
      const updates: string[] = [];
      const args: (string | null)[] = [];

      if (user.name !== undefined) {
        updates.push("name = ?");
        args.push(user.name);
      }
      if (user.image !== undefined) {
        updates.push("image = ?");
        args.push(user.image);
      }
      if (user.email !== undefined) {
        updates.push("email = ?");
        args.push(user.email);
      }

      updates.push("updated_at = CURRENT_TIMESTAMP");
      args.push(user.id);

      await db.execute({
        sql: `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
        args,
      });

      const updated = await this.getUser!(user.id);
      return updated!;
    },

    async deleteUser(userId: string): Promise<void> {
      await db.execute({
        sql: `DELETE FROM users WHERE id = ?`,
        args: [userId],
      });
    },

    async linkAccount(account: AdapterAccount): Promise<AdapterAccount> {
      const id = generateId();
      await db.execute({
        sql: `INSERT INTO accounts (id, user_id, type, provider, provider_account_id, refresh_token, access_token, expires_at, token_type, scope, id_token, session_state)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          id,
          account.userId,
          account.type,
          account.provider,
          account.providerAccountId,
          account.refresh_token || null,
          account.access_token || null,
          account.expires_at || null,
          account.token_type || null,
          account.scope || null,
          account.id_token || null,
          account.session_state || null,
        ],
      });

      // Google IDをユーザーに保存
      if (account.provider === "google") {
        await db.execute({
          sql: `UPDATE users SET google_id = ? WHERE id = ?`,
          args: [account.providerAccountId, account.userId],
        });
      }

      return account;
    },

    async unlinkAccount({ providerAccountId, provider }: Pick<AdapterAccount, "provider" | "providerAccountId">): Promise<void> {
      await db.execute({
        sql: `DELETE FROM accounts WHERE provider = ? AND provider_account_id = ?`,
        args: [provider, providerAccountId],
      });
    },

    async createSession(session: { sessionToken: string; userId: string; expires: Date }): Promise<AdapterSession> {
      const id = generateId();
      await db.execute({
        sql: `INSERT INTO sessions (id, session_token, user_id, expires) VALUES (?, ?, ?, ?)`,
        args: [id, session.sessionToken, session.userId, session.expires.toISOString()],
      });

      return {
        sessionToken: session.sessionToken,
        userId: session.userId,
        expires: session.expires,
      };
    },

    async getSessionAndUser(sessionToken: string): Promise<{ session: AdapterSession; user: AdapterUser } | null> {
      const result = await db.execute({
        sql: `SELECT s.session_token, s.user_id, s.expires, u.id, u.email, u.name, u.image
              FROM sessions s
              JOIN users u ON s.user_id = u.id
              WHERE s.session_token = ?`,
        args: [sessionToken],
      });

      if (result.rows.length === 0) return null;

      const row = result.rows[0];
      return {
        session: {
          sessionToken: row.session_token as string,
          userId: row.user_id as string,
          expires: new Date(row.expires as string),
        },
        user: {
          id: row.id as string,
          email: row.email as string,
          emailVerified: null,
          name: row.name as string | null,
          image: row.image as string | null,
        },
      };
    },

    async updateSession(session: Partial<AdapterSession> & Pick<AdapterSession, "sessionToken">): Promise<AdapterSession | null> {
      if (session.expires) {
        await db.execute({
          sql: `UPDATE sessions SET expires = ? WHERE session_token = ?`,
          args: [session.expires.toISOString(), session.sessionToken],
        });
      }

      const result = await db.execute({
        sql: `SELECT session_token, user_id, expires FROM sessions WHERE session_token = ?`,
        args: [session.sessionToken],
      });

      if (result.rows.length === 0) return null;

      const row = result.rows[0];
      return {
        sessionToken: row.session_token as string,
        userId: row.user_id as string,
        expires: new Date(row.expires as string),
      };
    },

    async deleteSession(sessionToken: string): Promise<void> {
      await db.execute({
        sql: `DELETE FROM sessions WHERE session_token = ?`,
        args: [sessionToken],
      });
    },

    async createVerificationToken(verificationToken: VerificationToken): Promise<VerificationToken> {
      await db.execute({
        sql: `INSERT INTO verification_tokens (identifier, token, expires) VALUES (?, ?, ?)`,
        args: [verificationToken.identifier, verificationToken.token, verificationToken.expires.toISOString()],
      });

      return verificationToken;
    },

    async useVerificationToken({ identifier, token }: { identifier: string; token: string }): Promise<VerificationToken | null> {
      const result = await db.execute({
        sql: `SELECT identifier, token, expires FROM verification_tokens WHERE identifier = ? AND token = ?`,
        args: [identifier, token],
      });

      if (result.rows.length === 0) return null;

      const row = result.rows[0];

      await db.execute({
        sql: `DELETE FROM verification_tokens WHERE identifier = ? AND token = ?`,
        args: [identifier, token],
      });

      return {
        identifier: row.identifier as string,
        token: row.token as string,
        expires: new Date(row.expires as string),
      };
    },
  };
}

