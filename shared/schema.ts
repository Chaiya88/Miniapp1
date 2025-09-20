// Database schema for DOGLC Digital Wallet - Telegram Users
// Created from blueprint:javascript_database integration
import { pgTable, serial, text, timestamp, bigint, boolean, jsonb, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Telegram Users table - main user registry
export const telegramUsers = pgTable('telegram_users', {
  id: serial('id').primaryKey(),
  telegram_id: bigint('telegram_id', { mode: 'bigint' }).notNull().unique(),
  first_name: text('first_name').notNull(),
  last_name: text('last_name'),
  username: text('username'),
  language_code: text('language_code').default('en'),
  is_bot: boolean('is_bot').default(false),
  is_premium: boolean('is_premium').default(false),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
  last_seen: timestamp('last_seen').defaultNow(),
  status: text('status').default('active'), // active, suspended, deleted
}, (table) => ({
  telegramIdIdx: index('telegram_id_idx').on(table.telegram_id),
  usernameIdx: index('username_idx').on(table.username),
  statusIdx: index('status_idx').on(table.status),
}));

// User Sessions table - authentication and session management
export const userSessions = pgTable('user_sessions', {
  id: serial('id').primaryKey(),
  telegram_user_id: bigint('telegram_user_id', { mode: 'bigint' }).notNull(),
  refresh_token: text('refresh_token').notNull().unique(),
  device_info: text('device_info'),
  ip_address: text('ip_address'),
  user_agent: text('user_agent'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  expires_at: timestamp('expires_at').notNull(),
  last_activity: timestamp('last_activity').defaultNow(),
  activity_count: bigint('activity_count', { mode: 'number' }).default(0),
  is_active: boolean('is_active').default(true),
}, (table) => ({
  telegramUserIdIdx: index('session_telegram_user_id_idx').on(table.telegram_user_id),
  refreshTokenIdx: index('refresh_token_idx').on(table.refresh_token),
  expiresAtIdx: index('expires_at_idx').on(table.expires_at),
  isActiveIdx: index('is_active_idx').on(table.is_active),
}));

// Session Activity table - detailed user activity tracking
export const sessionActivity = pgTable('session_activity', {
  id: serial('id').primaryKey(),
  session_id: bigint('session_id', { mode: 'number' }).notNull(),
  telegram_user_id: bigint('telegram_user_id', { mode: 'bigint' }).notNull(),
  action: text('action').notNull(), // api_request, navigation, data_refresh, window_focus, etc.
  details: jsonb('details'), // Additional activity details
  endpoint: text('endpoint'), // API endpoint if action is api_request
  method: text('method'), // HTTP method if applicable
  ip_address: text('ip_address'),
  user_agent: text('user_agent'),
  created_at: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  sessionIdIdx: index('activity_session_id_idx').on(table.session_id),
  telegramUserIdIdx: index('activity_telegram_user_id_idx').on(table.telegram_user_id),
  actionIdx: index('activity_action_idx').on(table.action),
  createdAtIdx: index('activity_created_at_idx').on(table.created_at),
}));

// User Profiles table - extended user information
export const userProfiles = pgTable('user_profiles', {
  id: serial('id').primaryKey(),
  telegram_user_id: bigint('telegram_user_id', { mode: 'bigint' }).notNull().unique(),
  display_name: text('display_name'),
  bio: text('bio'),
  avatar_url: text('avatar_url'),
  preferred_language: text('preferred_language').default('en'),
  timezone: text('timezone'),
  notification_settings: jsonb('notification_settings'),
  privacy_settings: jsonb('privacy_settings'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  telegramUserIdIdx: index('profile_telegram_user_id_idx').on(table.telegram_user_id),
}));

// Define relations between tables
export const telegramUsersRelations = relations(telegramUsers, ({ many, one }) => ({
  sessions: many(userSessions),
  activities: many(sessionActivity),
  profile: one(userProfiles, {
    fields: [telegramUsers.telegram_id],
    references: [userProfiles.telegram_user_id],
  }),
}));

export const userSessionsRelations = relations(userSessions, ({ one, many }) => ({
  user: one(telegramUsers, {
    fields: [userSessions.telegram_user_id],
    references: [telegramUsers.telegram_id],
  }),
  activities: many(sessionActivity),
}));

export const sessionActivityRelations = relations(sessionActivity, ({ one }) => ({
  session: one(userSessions, {
    fields: [sessionActivity.session_id],
    references: [userSessions.id],
  }),
  user: one(telegramUsers, {
    fields: [sessionActivity.telegram_user_id],
    references: [telegramUsers.telegram_id],
  }),
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(telegramUsers, {
    fields: [userProfiles.telegram_user_id],
    references: [telegramUsers.telegram_id],
  }),
}));

// Export types for use in application
export type TelegramUser = typeof telegramUsers.$inferSelect;
export type InsertTelegramUser = typeof telegramUsers.$inferInsert;
export type UserSession = typeof userSessions.$inferSelect;
export type InsertUserSession = typeof userSessions.$inferInsert;
export type SessionActivityRecord = typeof sessionActivity.$inferSelect;
export type InsertSessionActivity = typeof sessionActivity.$inferInsert;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

// Legacy compatibility types (for existing code)
export type User = TelegramUser;
export type InsertUser = InsertTelegramUser;
export { telegramUsers as users }; // Legacy alias