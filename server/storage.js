// Database storage implementation for DOGLC Digital Wallet
// Created from blueprint:javascript_database integration
import { 
  telegramUsers, 
  userSessions, 
  sessionActivity, 
  userProfiles,
  // Legacy compatibility
  telegramUsers as users
} from '../shared/schema.js';
import { db } from './db.js';
import { eq, and, desc, gte } from 'drizzle-orm';

/**
 * Legacy IStorage interface for compatibility
 */
// export interface IStorage {
//   getUser(id: number): Promise<User | undefined>;
//   getUserByUsername(username: string): Promise<User | undefined>;
//   createUser(insertUser: InsertUser): Promise<User>;
// }

/**
 * Enhanced DatabaseStorage class with full Telegram user support
 * Implements IStorage interface for backward compatibility
 */
export class DatabaseStorage {
  
  // ===== TELEGRAM USERS =====
  
  async getTelegramUser(telegramId) {
    try {
      const [user] = await db
        .select()
        .from(telegramUsers)
        .where(eq(telegramUsers.telegram_id, telegramId))
        .limit(1);
      return user || undefined;
    } catch (error) {
      console.error('Failed to get Telegram user:', error);
      return undefined;
    }
  }

  async getUserByTelegramId(telegramId) {
    return this.getTelegramUser(telegramId);
  }

  async createTelegramUser(userData) {
    try {
      const [user] = await db
        .insert(telegramUsers)
        .values({
          ...userData,
          created_at: new Date(),
          updated_at: new Date(),
          last_seen: new Date(),
        })
        .returning();
      return user;
    } catch (error) {
      console.error('Failed to create Telegram user:', error);
      throw error;
    }
  }

  async updateTelegramUser(telegramId, userData) {
    try {
      const [user] = await db
        .update(telegramUsers)
        .set({
          ...userData,
          updated_at: new Date(),
        })
        .where(eq(telegramUsers.telegram_id, telegramId))
        .returning();
      return user || undefined;
    } catch (error) {
      console.error('Failed to update Telegram user:', error);
      return undefined;
    }
  }

  async updateLastSeen(telegramId) {
    try {
      await db
        .update(telegramUsers)
        .set({ 
          last_seen: new Date(),
          updated_at: new Date() 
        })
        .where(eq(telegramUsers.telegram_id, telegramId));
    } catch (error) {
      console.error('Failed to update last seen:', error);
    }
  }

  // ===== USER SESSIONS =====

  async createSession(sessionData) {
    try {
      const [session] = await db
        .insert(userSessions)
        .values({
          ...sessionData,
          created_at: new Date(),
          last_activity: new Date(),
        })
        .returning();
      return session;
    } catch (error) {
      console.error('Failed to create session:', error);
      throw error;
    }
  }

  async getSession(refreshToken) {
    try {
      const [session] = await db
        .select()
        .from(userSessions)
        .where(and(
          eq(userSessions.refresh_token, refreshToken),
          eq(userSessions.is_active, true)
        ))
        .limit(1);
      return session || undefined;
    } catch (error) {
      console.error('Failed to get session:', error);
      return undefined;
    }
  }

  async getSessionByTelegramId(telegramId) {
    try {
      const [session] = await db
        .select()
        .from(userSessions)
        .where(and(
          eq(userSessions.telegram_user_id, telegramId),
          eq(userSessions.is_active, true),
          gte(userSessions.expires_at, new Date())
        ))
        .orderBy(desc(userSessions.created_at))
        .limit(1);
      return session || undefined;
    } catch (error) {
      console.error('Failed to get session by Telegram ID:', error);
      return undefined;
    }
  }

  async updateSessionActivity(telegramId, action, details) {
    try {
      // Get active session
      const session = await this.getSessionByTelegramId(telegramId);
      if (!session) return false;

      // Update session last activity and increment counter
      await db
        .update(userSessions)
        .set({ 
          last_activity: new Date(),
          activity_count: session.activity_count + 1
        })
        .where(eq(userSessions.id, session.id));

      // Record detailed activity
      await this.recordSessionActivity({
        session_id: session.id,
        telegram_user_id: telegramId,
        action,
        details: details ? JSON.stringify(details) : null,
        endpoint: details?.endpoint || null,
        method: details?.method || null,
        ip_address: details?.ip || null,
        user_agent: details?.user_agent || null,
      });

      return true;
    } catch (error) {
      console.error('Failed to update session activity:', error);
      return false;
    }
  }

  async revokeSession(refreshToken) {
    try {
      const result = await db
        .update(userSessions)
        .set({ is_active: false })
        .where(eq(userSessions.refresh_token, refreshToken));
      return true;
    } catch (error) {
      console.error('Failed to revoke session:', error);
      return false;
    }
  }

  async cleanupExpiredSessions() {
    try {
      // Deactivate expired sessions
      const now = new Date();
      await db
        .update(userSessions)
        .set({ is_active: false })
        .where(and(
          eq(userSessions.is_active, true),
          gte(now, userSessions.expires_at)
        ));

      // Count active sessions
      const activeSessions = await db
        .select({ count: telegramUsers.id })
        .from(userSessions)
        .where(and(
          eq(userSessions.is_active, true),
          gte(userSessions.expires_at, now)
        ));

      return {
        cleaned: 0, // We don't hard delete, just deactivate
        active: activeSessions.length
      };
    } catch (error) {
      console.error('Failed to cleanup expired sessions:', error);
      return { cleaned: 0, active: 0 };
    }
  }

  // ===== SESSION ACTIVITY =====

  async recordSessionActivity(activityData) {
    try {
      const [activity] = await db
        .insert(sessionActivity)
        .values({
          ...activityData,
          created_at: new Date(),
        })
        .returning();
      return activity;
    } catch (error) {
      console.error('Failed to record session activity:', error);
      throw error;
    }
  }

  // ===== USER PROFILES =====

  async getUserProfile(telegramId) {
    try {
      const [profile] = await db
        .select()
        .from(userProfiles)
        .where(eq(userProfiles.telegram_user_id, telegramId))
        .limit(1);
      return profile || undefined;
    } catch (error) {
      console.error('Failed to get user profile:', error);
      return undefined;
    }
  }

  async createUserProfile(profileData) {
    try {
      const [profile] = await db
        .insert(userProfiles)
        .values({
          ...profileData,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning();
      return profile;
    } catch (error) {
      console.error('Failed to create user profile:', error);
      throw error;
    }
  }

  // ===== LEGACY COMPATIBILITY =====

  async getUser(id) {
    // Convert number to bigint for telegram_id lookup
    return this.getTelegramUser(BigInt(id));
  }

  async getUserByUsername(username) {
    try {
      const [user] = await db
        .select()
        .from(telegramUsers)
        .where(eq(telegramUsers.username, username))
        .limit(1);
      return user || undefined;
    } catch (error) {
      console.error('Failed to get user by username:', error);
      return undefined;
    }
  }

  async createUser(insertUser) {
    return this.createTelegramUser(insertUser);
  }
}

// Export singleton instance
export const storage = new DatabaseStorage();