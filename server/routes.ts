import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { insertScriptSchema, type ScriptFilters, type User } from "@shared/schema";
import { z } from "zod";
import connectPgSimple from "connect-pg-simple";
import pg from "pg";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

const PgSession = connectPgSimple(session);

// Initialize pool only if DATABASE_URL is provided
let pool: any = null;
if (process.env.DATABASE_URL) {
  pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  });
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "غير مسجل الدخول" });
  }
  next();
}

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "غير مسجل الدخول" });
  }
  const user = await storage.getUser(req.session.userId);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "غير مصرح" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register Object Storage routes for file uploads
  registerObjectStorageRoutes(app);

  // Only setup session and auth routes if database is available
  if (pool) {
    app.use(
      session({
        store: new PgSession({
          pool,
          tableName: "sessions",
          createTableIfMissing: true,
        }),
        secret: process.env.SESSION_SECRET || "rscripts-secret-key-2024",
        resave: false,
        saveUninitialized: false,
        cookie: {
          secure: process.env.NODE_ENV === "production",
          httpOnly: true,
          maxAge: 7 * 24 * 60 * 60 * 1000,
        },
      })
    );
  } else {
    // Use memory session store if no database
    const memoryStore = require("memorystore");
    const MemoryStore = memoryStore(session);
    
    app.use(
      session({
        store: new MemoryStore({
          checkPeriod: 86400000,
        }),
        secret: process.env.SESSION_SECRET || "rscripts-secret-key-2024",
        resave: false,
        saveUninitialized: false,
        cookie: {
          httpOnly: true,
          maxAge: 7 * 24 * 60 * 60 * 1000,
        },
      })
    );
  }

  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "اسم المستخدم وكلمة المرور مطلوبان" });
      }
      
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "اسم المستخدم موجود مسبقاً" });
      }
      
      const user = await storage.createUser({ username, password });
      req.session.userId = user.id;
      
      res.json({ user: { id: user.id, username: user.username, avatar: user.avatar, role: user.role, isVerified: user.isVerified } });
    } catch (error) {
      res.status(500).json({ error: "فشل في إنشاء الحساب" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });
      }
      
      if (user.isBanned) {
        return res.status(403).json({ error: "تم حظر حسابك" });
      }
      
      req.session.userId = user.id;
      
      res.json({ user: { id: user.id, username: user.username, avatar: user.avatar, role: user.role, isVerified: user.isVerified } });
    } catch (error) {
      res.status(500).json({ error: "فشل في تسجيل الدخول" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "فشل في تسجيل الخروج" });
      }
      res.json({ message: "تم تسجيل الخروج" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.json({ user: null });
      }
      
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.json({ user: null });
      }
      
      res.json({ user: { id: user.id, username: user.username, avatar: user.avatar, role: user.role, isVerified: user.isVerified } });
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب بيانات المستخدم" });
    }
  });

  app.patch("/api/auth/profile", requireAuth, async (req, res) => {
    try {
      const { username, avatar } = req.body;
      const updates: Partial<User> = {};
      
      if (username) {
        const existingUser = await storage.getUserByUsername(username);
        if (existingUser && existingUser.id !== req.session.userId) {
          return res.status(400).json({ error: "اسم المستخدم موجود مسبقاً" });
        }
        updates.username = username;
      }
      
      if (avatar !== undefined) {
        updates.avatar = avatar;
      }
      
      const user = await storage.updateUser(req.session.userId!, updates);
      res.json({ user: { id: user!.id, username: user!.username, avatar: user!.avatar, role: user!.role, isVerified: user!.isVerified } });
    } catch (error) {
      res.status(500).json({ error: "فشل في تحديث الملف الشخصي" });
    }
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  app.get("/api/scripts", async (req, res) => {
    try {
      const filters: ScriptFilters = {
        search: req.query.search as string | undefined,
        hasKeySystem: req.query.hasKeySystem === "true" ? true : req.query.hasKeySystem === "false" ? false : undefined,
        isMobileFriendly: req.query.isMobileFriendly === "true" ? true : undefined,
        isVerified: req.query.isVerified === "true" ? true : undefined,
        tab: (req.query.tab as "recent" | "trending" | "following") || "recent",
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 20,
        userId: req.session.userId,
      };

      const result = await storage.getScripts(filters);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to get scripts" });
    }
  });

  app.get("/api/scripts/:id", async (req, res) => {
    try {
      const script = await storage.getScript(req.params.id);
      if (!script) {
        return res.status(404).json({ error: "Script not found" });
      }
      
      await storage.incrementViews(req.params.id);
      res.json(script);
    } catch (error) {
      res.status(500).json({ error: "Failed to get script" });
    }
  });

  app.post("/api/scripts", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(401).json({ error: "غير مسجل الدخول" });
      }
      
      const validatedData = insertScriptSchema.parse({
        ...req.body,
        authorId: user.id,
        authorUsername: user.username,
        authorAvatar: user.avatar,
      });
      
      const script = await storage.createScript(validatedData);
      res.status(201).json(script);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid script data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create script" });
    }
  });

  app.delete("/api/scripts/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteScript(req.params.id);
      res.json({ message: "تم حذف السكريبت" });
    } catch (error) {
      res.status(500).json({ error: "فشل في حذف السكريبت" });
    }
  });

  app.get("/api/scripts/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getComments(req.params.id);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب التعليقات" });
    }
  });

  app.post("/api/scripts/:id/comments", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(401).json({ error: "غير مسجل الدخول" });
      }
      
      const { content } = req.body;
      if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: "التعليق مطلوب" });
      }
      
      const comment = await storage.createComment(
        req.params.id,
        user.id,
        user.username,
        user.avatar,
        content.trim()
      );
      res.status(201).json(comment);
    } catch (error) {
      res.status(500).json({ error: "فشل في إضافة التعليق" });
    }
  });

  app.delete("/api/comments/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteComment(req.params.id);
      res.json({ message: "تم حذف التعليق" });
    } catch (error) {
      res.status(500).json({ error: "فشل في حذف التعليق" });
    }
  });

  app.post("/api/users/:id/follow", requireAuth, async (req, res) => {
    try {
      await storage.follow(req.session.userId!, req.params.id);
      res.json({ message: "تمت المتابعة" });
    } catch (error) {
      res.status(500).json({ error: "فشل في المتابعة" });
    }
  });

  app.delete("/api/users/:id/follow", requireAuth, async (req, res) => {
    try {
      await storage.unfollow(req.session.userId!, req.params.id);
      res.json({ message: "تم إلغاء المتابعة" });
    } catch (error) {
      res.status(500).json({ error: "فشل في إلغاء المتابعة" });
    }
  });

  app.get("/api/users/:id/following", requireAuth, async (req, res) => {
    try {
      const isFollowing = await storage.isFollowing(req.session.userId!, req.params.id);
      res.json({ isFollowing });
    } catch (error) {
      res.status(500).json({ error: "فشل في التحقق من المتابعة" });
    }
  });

  app.post("/api/scripts/:id/like", requireAuth, async (req, res) => {
    try {
      await storage.likeScript(req.params.id, req.session.userId!);
      const script = await storage.getScript(req.params.id);
      res.json({ message: "تم إضافة الإعجاب", likes: script?.likes || 0 });
    } catch (error) {
      res.status(500).json({ error: "فشل في إضافة الإعجاب" });
    }
  });

  app.delete("/api/scripts/:id/like", requireAuth, async (req, res) => {
    try {
      await storage.unlikeScript(req.params.id, req.session.userId!);
      const script = await storage.getScript(req.params.id);
      res.json({ message: "تم إزالة الإعجاب", likes: script?.likes || 0 });
    } catch (error) {
      res.status(500).json({ error: "فشل في إزالة الإعجاب" });
    }
  });

  app.get("/api/scripts/:id/liked", requireAuth, async (req, res) => {
    try {
      const isLiked = await storage.isScriptLikedByUser(req.params.id, req.session.userId!);
      res.json({ isLiked });
    } catch (error) {
      res.status(500).json({ error: "فشل في التحقق من الإعجاب" });
    }
  });

  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users.map(u => ({
        id: u.id,
        username: u.username,
        avatar: u.avatar,
        role: u.role,
        isVerified: u.isVerified,
        isBanned: u.isBanned,
        createdAt: u.createdAt,
      })));
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب المستخدمين" });
    }
  });

  app.patch("/api/admin/users/:id/ban", requireAdmin, async (req, res) => {
    try {
      const { banned } = req.body;
      await storage.banUser(req.params.id, banned);
      res.json({ message: banned ? "تم حظر المستخدم" : "تم إلغاء حظر المستخدم" });
    } catch (error) {
      res.status(500).json({ error: "فشل في تحديث حالة الحظر" });
    }
  });

  app.patch("/api/admin/users/:id/verify", requireAdmin, async (req, res) => {
    try {
      const { verified } = req.body;
      await storage.verifyUser(req.params.id, verified);
      res.json({ message: verified ? "تم توثيق المستخدم" : "تم إلغاء توثيق المستخدم" });
    } catch (error) {
      res.status(500).json({ error: "فشل في تحديث حالة التوثيق" });
    }
  });

  return httpServer;
}
