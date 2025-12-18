import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  avatar: text("avatar"),
  role: text("role").default("user"),
  isVerified: boolean("is_verified").default(false),
  isPro: boolean("is_pro").default(false),
  isBanned: boolean("is_banned").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const scripts = pgTable("scripts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  code: text("code").notNull(),
  gameName: text("game_name").notNull(),
  gameIcon: text("game_icon"),
  thumbnail: text("thumbnail"),
  authorId: varchar("author_id").references(() => users.id),
  authorUsername: text("author_username").notNull(),
  authorAvatar: text("author_avatar"),
  views: integer("views").default(0),
  likes: integer("likes").default(0),
  rating: integer("rating").default(0),
  hasKeySystem: boolean("has_key_system").default(false),
  isMobileFriendly: boolean("is_mobile_friendly").default(false),
  isVerified: boolean("is_verified").default(false),
  isPaid: boolean("is_paid").default(false),
  isBumped: boolean("is_bumped").default(false),
  isNew: boolean("is_new").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const follows = pgTable("follows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: varchar("follower_id").references(() => users.id).notNull(),
  followingId: varchar("following_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scriptId: varchar("script_id").references(() => scripts.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  username: text("username").notNull(),
  userAvatar: text("user_avatar"),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const scriptLikes = pgTable("script_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scriptId: varchar("script_id").references(() => scripts.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessions = pgTable("sessions", {
  sid: varchar("sid").primaryKey(),
  sess: text("sess").notNull(),
  expire: timestamp("expire").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertScriptSchema = createInsertSchema(scripts).omit({
  id: true,
  createdAt: true,
  views: true,
  likes: true,
});

export const insertCommentSchema = createInsertSchema(comments).pick({
  content: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertScript = z.infer<typeof insertScriptSchema>;
export type Script = typeof scripts.$inferSelect;
export type Follow = typeof follows.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type ScriptLike = typeof scriptLikes.$inferSelect;

export interface ScriptFilters {
  search?: string;
  hasKeySystem?: boolean;
  isMobileFriendly?: boolean;
  isVerified?: boolean;
  tab?: 'recent' | 'trending' | 'following';
  page?: number;
  limit?: number;
  userId?: string;
}

export interface PaginatedScripts {
  scripts: Script[];
  total: number;
  page: number;
  totalPages: number;
}

export interface SiteStats {
  registeredUsers: number;
  guests: number;
  totalScripts: number;
}
