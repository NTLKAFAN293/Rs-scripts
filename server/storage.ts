import { type User, type InsertUser, type Script, type InsertScript, type ScriptFilters, type PaginatedScripts, type SiteStats, type Comment, type Follow, type ScriptLike, users, scripts, comments, follows, scriptLikes } from "@shared/schema";
import { db } from "./db";
import { eq, like, and, or, desc, asc, sql, count } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  banUser(id: string, banned: boolean): Promise<void>;
  verifyUser(id: string, verified: boolean): Promise<void>;
  
  getScripts(filters: ScriptFilters): Promise<PaginatedScripts>;
  getScript(id: string): Promise<Script | undefined>;
  createScript(script: InsertScript): Promise<Script>;
  deleteScript(id: string): Promise<void>;
  incrementViews(id: string): Promise<void>;
  
  getComments(scriptId: string): Promise<Comment[]>;
  createComment(scriptId: string, userId: string, username: string, userAvatar: string | null, content: string): Promise<Comment>;
  deleteComment(id: string): Promise<void>;
  
  follow(followerId: string, followingId: string): Promise<void>;
  unfollow(followerId: string, followingId: string): Promise<void>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  getFollowersCount(userId: string): Promise<number>;
  getFollowingCount(userId: string): Promise<number>;
  
  likeScript(scriptId: string, userId: string): Promise<void>;
  unlikeScript(scriptId: string, userId: string): Promise<void>;
  isScriptLikedByUser(scriptId: string, userId: string): Promise<boolean>;
  
  getStats(): Promise<SiteStats>;
  getAllUsers(): Promise<User[]>;
}

const sampleScripts: Omit<Script, "id">[] = [
  {
    title: "Vexilus Labs - RIVALS سكريبت متقدم",
    description: "سكريبت متقدم للعبة RIVALS يتضمن العديد من المميزات مثل Aimbot و ESP وغيرها من الأدوات المفيدة.",
    code: `-- Vexilus Labs RIVALS Script
local Library = loadstring(game:HttpGet("https://raw.githubusercontent.com/vexilus/ui/main/lib.lua"))()
local Window = Library:CreateWindow("Vexilus Labs - RIVALS")

local Combat = Window:CreateTab("Combat")
Combat:CreateToggle("Aimbot", function(value)
    getgenv().Aimbot = value
end)

Combat:CreateSlider("FOV", 50, 500, 180, function(value)
    getgenv().FOV = value
end)

local ESP = Window:CreateTab("ESP")
ESP:CreateToggle("Player ESP", function(value)
    getgenv().PlayerESP = value
end)

Library:Init()`,
    gameName: "RIVALS",
    gameIcon: null,
    thumbnail: null,
    authorId: null,
    authorUsername: "vexscripts",
    authorAvatar: null,
    views: 14710,
    likes: 4,
    rating: 100,
    hasKeySystem: true,
    isMobileFriendly: true,
    isVerified: false,
    isPaid: false,
    isBumped: true,
    isNew: false,
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
  },
  {
    title: "سكريبت Doors متقدم",
    description: "سكريبت للعبة DOORS يتضمن ESP للوحوش وتجاوز العقبات تلقائياً.",
    code: `-- Doors Script
local Doors = {}
Doors.ESP = true
Doors.AutoDodge = true

game:GetService("RunService").Heartbeat:Connect(function()
    if Doors.ESP then
        for _, entity in pairs(workspace.Entities:GetChildren()) do
            -- ESP Logic
        end
    end
end)

return Doors`,
    gameName: "DOORS",
    gameIcon: null,
    thumbnail: null,
    authorId: null,
    authorUsername: "Strivex",
    authorAvatar: null,
    views: 75,
    likes: 0,
    rating: 0,
    hasKeySystem: true,
    isMobileFriendly: false,
    isVerified: false,
    isPaid: false,
    isBumped: false,
    isNew: true,
    createdAt: new Date(Date.now() - 53 * 60 * 1000),
  },
  {
    title: "ManaV2ForRoblox [Xeno/Solara support]",
    description: "سكريبت Mana V2 للعبة Murder Mystery 2 مع دعم Xeno و Solara.",
    code: `-- ManaV2 Script
local Mana = loadstring(game:HttpGet("https://mana.gg/v2"))()
Mana:Initialize()
Mana:EnableESP()
Mana:EnableAimbot()`,
    gameName: "Murder Mystery 2",
    gameIcon: null,
    thumbnail: null,
    authorId: null,
    authorUsername: "Maanaaa",
    authorAvatar: null,
    views: 52470,
    likes: 10,
    rating: 26,
    hasKeySystem: false,
    isMobileFriendly: false,
    isVerified: true,
    isPaid: false,
    isBumped: true,
    isNew: false,
    createdAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Blox Fruits Auto Farm Hub",
    description: "سكريبت أوتو فارم متقدم للعبة Blox Fruits مع جميع المميزات.",
    code: `-- Blox Fruits Script
local BF = loadstring(game:HttpGet("https://bloxfruits.gg/autofarm.lua"))()
BF:AutoFarm()
BF:AutoQuest()
BF:AutoRaid()`,
    gameName: "Blox Fruits",
    gameIcon: null,
    thumbnail: null,
    authorId: null,
    authorUsername: "BloxMaster",
    authorAvatar: null,
    views: 25000,
    likes: 50,
    rating: 95,
    hasKeySystem: false,
    isMobileFriendly: true,
    isVerified: true,
    isPaid: false,
    isBumped: false,
    isNew: false,
    createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000),
  },
];

export class DatabaseStorage implements IStorage {
  private initialized = false;

  private async ensureInitialized() {
    if (this.initialized) return;
    
    try {
      const existingScripts = await db.select().from(scripts).limit(1);
      if (existingScripts.length === 0) {
        for (const script of sampleScripts) {
          await db.insert(scripts).values({
            id: randomUUID(),
            ...script,
          });
        }
      }
      
      const adminUser = await db.select().from(users).where(eq(users.username, "admin")).limit(1);
      if (adminUser.length === 0) {
        try {
          await db.insert(users).values({
            id: randomUUID(),
            username: "admin",
            password: "admin",
            role: "admin",
            isVerified: true,
            isPro: true,
            isBanned: false,
          });
        } catch (e) {
          // Admin user already exists, ignore
        }
      }
      
      this.initialized = true;
    } catch (error) {
      console.error("Database initialization error:", error);
      this.initialized = true; // Mark as initialized to avoid infinite loops
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    await this.ensureInitialized();
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    await this.ensureInitialized();
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    await this.ensureInitialized();
    const id = randomUUID();
    const result = await db.insert(users).values({
      id,
      ...insertUser,
      role: "user",
      isVerified: false,
      isPro: false,
      isBanned: false,
    }).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    await this.ensureInitialized();
    const result = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  async banUser(id: string, banned: boolean): Promise<void> {
    await this.ensureInitialized();
    await db.update(users).set({ isBanned: banned }).where(eq(users.id, id));
  }

  async verifyUser(id: string, verified: boolean): Promise<void> {
    await this.ensureInitialized();
    await db.update(users).set({ isVerified: verified }).where(eq(users.id, id));
  }

  async getScripts(filters: ScriptFilters): Promise<PaginatedScripts> {
    await this.ensureInitialized();
    
    let query = db.select().from(scripts);
    const conditions = [];

    if (filters.search) {
      const searchTerm = `%${filters.search}%`;
      conditions.push(
        or(
          like(scripts.title, searchTerm),
          like(scripts.gameName, searchTerm),
          like(scripts.authorUsername, searchTerm)
        )
      );
    }

    if (filters.hasKeySystem !== undefined) {
      conditions.push(eq(scripts.hasKeySystem, filters.hasKeySystem));
    }

    if (filters.isMobileFriendly !== undefined) {
      conditions.push(eq(scripts.isMobileFriendly, filters.isMobileFriendly));
    }

    if (filters.isVerified !== undefined) {
      conditions.push(eq(scripts.isVerified, filters.isVerified));
    }

    if (filters.userId && filters.tab === 'following') {
      const following = await db.select({ followingId: follows.followingId })
        .from(follows)
        .where(eq(follows.followerId, filters.userId));
      const followingIds = following.map(f => f.followingId);
      if (followingIds.length > 0) {
        conditions.push(sql`${scripts.authorId} IN (${sql.join(followingIds.map(id => sql`${id}`), sql`, `)})`);
      } else {
        return { scripts: [], total: 0, page: 1, totalPages: 0 };
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const countResult = await db.select({ count: count() }).from(scripts).where(whereClause);
    const total = Number(countResult[0]?.count || 0);

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;

    const orderBy = filters.tab === "trending" ? desc(scripts.views) : desc(scripts.createdAt);

    const result = await db.select()
      .from(scripts)
      .where(whereClause)
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    return {
      scripts: result,
      total,
      page,
      totalPages,
    };
  }

  async getScript(id: string): Promise<Script | undefined> {
    await this.ensureInitialized();
    const result = await db.select().from(scripts).where(eq(scripts.id, id)).limit(1);
    return result[0];
  }

  async createScript(insertScript: InsertScript): Promise<Script> {
    await this.ensureInitialized();
    const id = randomUUID();
    const result = await db.insert(scripts).values({
      id,
      ...insertScript,
      views: 0,
      likes: 0,
      rating: 0,
      isNew: true,
    }).returning();
    return result[0];
  }

  async deleteScript(id: string): Promise<void> {
    await this.ensureInitialized();
    await db.delete(comments).where(eq(comments.scriptId, id));
    await db.delete(scripts).where(eq(scripts.id, id));
  }

  async incrementViews(id: string): Promise<void> {
    await this.ensureInitialized();
    await db.update(scripts).set({ 
      views: sql`${scripts.views} + 1` 
    }).where(eq(scripts.id, id));
  }

  async getComments(scriptId: string): Promise<Comment[]> {
    await this.ensureInitialized();
    return await db.select().from(comments).where(eq(comments.scriptId, scriptId)).orderBy(desc(comments.createdAt));
  }

  async createComment(scriptId: string, userId: string, username: string, userAvatar: string | null, content: string): Promise<Comment> {
    await this.ensureInitialized();
    const id = randomUUID();
    const result = await db.insert(comments).values({
      id,
      scriptId,
      userId,
      username,
      userAvatar,
      content,
    }).returning();
    return result[0];
  }

  async deleteComment(id: string): Promise<void> {
    await this.ensureInitialized();
    await db.delete(comments).where(eq(comments.id, id));
  }

  async follow(followerId: string, followingId: string): Promise<void> {
    await this.ensureInitialized();
    const existing = await db.select().from(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(follows).values({
        id: randomUUID(),
        followerId,
        followingId,
      });
    }
  }

  async unfollow(followerId: string, followingId: string): Promise<void> {
    await this.ensureInitialized();
    await db.delete(follows).where(
      and(eq(follows.followerId, followerId), eq(follows.followingId, followingId))
    );
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    await this.ensureInitialized();
    const result = await db.select().from(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)))
      .limit(1);
    return result.length > 0;
  }

  async getFollowersCount(userId: string): Promise<number> {
    await this.ensureInitialized();
    const result = await db.select({ count: count() }).from(follows).where(eq(follows.followingId, userId));
    return Number(result[0]?.count || 0);
  }

  async getFollowingCount(userId: string): Promise<number> {
    await this.ensureInitialized();
    const result = await db.select({ count: count() }).from(follows).where(eq(follows.followerId, userId));
    return Number(result[0]?.count || 0);
  }

  async likeScript(scriptId: string, userId: string): Promise<void> {
    await this.ensureInitialized();
    const existing = await db.select().from(scriptLikes)
      .where(and(eq(scriptLikes.scriptId, scriptId), eq(scriptLikes.userId, userId)))
      .limit(1);
    
    if (existing.length === 0) {
      await db.insert(scriptLikes).values({
        id: randomUUID(),
        scriptId,
        userId,
      });
      
      await db.update(scripts).set({
        likes: sql`${scripts.likes} + 1`
      }).where(eq(scripts.id, scriptId));
    }
  }

  async unlikeScript(scriptId: string, userId: string): Promise<void> {
    await this.ensureInitialized();
    const existing = await db.select().from(scriptLikes)
      .where(and(eq(scriptLikes.scriptId, scriptId), eq(scriptLikes.userId, userId)))
      .limit(1);
    
    if (existing.length > 0) {
      await db.delete(scriptLikes).where(
        and(eq(scriptLikes.scriptId, scriptId), eq(scriptLikes.userId, userId))
      );
      
      await db.update(scripts).set({
        likes: sql`${scripts.likes} - 1`
      }).where(eq(scripts.id, scriptId));
    }
  }

  async isScriptLikedByUser(scriptId: string, userId: string): Promise<boolean> {
    await this.ensureInitialized();
    const result = await db.select().from(scriptLikes)
      .where(and(eq(scriptLikes.scriptId, scriptId), eq(scriptLikes.userId, userId)))
      .limit(1);
    return result.length > 0;
  }

  async getStats(): Promise<SiteStats> {
    await this.ensureInitialized();
    const userCount = await db.select({ count: count() }).from(users);
    const scriptCount = await db.select({ count: count() }).from(scripts);
    
    return {
      registeredUsers: Number(userCount[0]?.count || 0),
      guests: 0,
      totalScripts: Number(scriptCount[0]?.count || 0),
    };
  }

  async getAllUsers(): Promise<User[]> {
    await this.ensureInitialized();
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }
}

export const storage = new DatabaseStorage();
