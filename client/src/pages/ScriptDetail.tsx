import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Eye,
  Heart,
  Copy,
  Share2,
  Flag,
  Key,
  Smartphone,
  CheckCircle2,
  Crown,
  TrendingUp,
  ArrowRight,
  Code2,
  FileText,
  MessageSquare,
  BarChart3,
  Loader2,
  Send,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Script, Comment } from "@shared/schema";

function formatTimeAgo(date: Date | null): string {
  if (!date) return "منذ فترة";
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 0) return "اليوم";
  if (diffDays === 1) return "أمس";
  if (diffDays < 7) return `منذ ${diffDays} أيام`;
  if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسابيع`;
  return `منذ ${Math.floor(diffDays / 30)} أشهر`;
}

function formatViews(views: number | null): string {
  if (!views) return "0";
  if (views >= 1000000) return `${(views / 1000000).toFixed(2)}م`;
  if (views >= 1000) return `${(views / 1000).toFixed(2)}ك`;
  return views.toString();
}

export default function ScriptDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const scriptId = params.id;
  const [commentText, setCommentText] = useState("");

  const { data: script, isLoading } = useQuery<Script>({
    queryKey: ["/api/scripts", scriptId],
    enabled: !!scriptId,
  });

  const { data: comments } = useQuery<Comment[]>({
    queryKey: [`/api/scripts/${scriptId}/comments`],
    enabled: !!scriptId,
  });

  const { data: followingData } = useQuery<{ isFollowing: boolean }>({
    queryKey: [`/api/users/${script?.authorId}/following`],
    enabled: !!script?.authorId && !!user,
  });

  const { data: likeData, refetch: refetchLikeData } = useQuery<{ isLiked: boolean }>({
    queryKey: [`/api/scripts/${scriptId}/liked`],
    enabled: !!scriptId && !!user,
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (!script?.authorId) {
        throw new Error("Author ID not found");
      }
      if (followingData?.isFollowing) {
        return apiRequest("DELETE", `/api/users/${script.authorId}/follow`);
      }
      return apiRequest("POST", `/api/users/${script.authorId}/follow`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${script?.authorId}/following`] });
      toast({
        title: followingData?.isFollowing ? "تم إلغاء المتابعة" : "تمت المتابعة",
        description: followingData?.isFollowing 
          ? `لم تعد تتابع @${script?.authorUsername}`
          : `أنت الآن تتابع @${script?.authorUsername}`,
      });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      if (!scriptId) {
        throw new Error("Script ID not found");
      }
      if (likeData?.isLiked) {
        return apiRequest("DELETE", `/api/scripts/${scriptId}/like`);
      }
      return apiRequest("POST", `/api/scripts/${scriptId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/scripts`, scriptId] });
      queryClient.invalidateQueries({ queryKey: [`/api/scripts/${scriptId}/liked`] });
      refetchLikeData();
      toast({
        title: likeData?.isLiked ? "تم إزالة الإعجاب" : "تم إضافة الإعجاب",
      });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!scriptId) {
        throw new Error("Script ID not found");
      }
      return apiRequest("POST", `/api/scripts/${scriptId}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/scripts/${scriptId}/comments`] });
      setCommentText("");
      toast({
        title: "تم إضافة التعليق",
        description: "تم نشر تعليقك بنجاح",
      });
    },
    onError: () => {
      toast({
        title: "فشل",
        description: "فشل في إضافة التعليق",
        variant: "destructive",
      });
    },
  });

  const handleCopyCode = () => {
    if (script?.code) {
      navigator.clipboard.writeText(script.code);
      toast({
        title: "تم النسخ",
        description: "تم نسخ الكود إلى الحافظة",
      });
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "تم النسخ",
      description: "تم نسخ رابط السكريبت",
    });
  };

  const handleFollow = () => {
    if (!user) {
      setLocation("/login");
      return;
    }
    followMutation.mutate();
  };

  const handleLike = () => {
    if (!user) {
      setLocation("/login");
      return;
    }
    likeMutation.mutate();
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setLocation("/login");
      return;
    }
    if (commentText.trim()) {
      commentMutation.mutate(commentText);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="animate-pulse">
              <div className="mb-6 h-8 w-64 rounded bg-muted" />
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <div className="aspect-video rounded-xl bg-muted" />
                </div>
                <div className="space-y-4">
                  <div className="h-40 rounded-xl bg-muted" />
                  <div className="h-24 rounded-xl bg-muted" />
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!script) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">404</h1>
            <p className="text-muted-foreground mb-6">لم يتم العثور على السكريبت</p>
            <Link href="/">
              <Button>العودة للرئيسية</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">الرئيسية</Link>
            <ArrowRight className="h-4 w-4 rotate-180" />
            <span>{script.gameName}</span>
            <ArrowRight className="h-4 w-4 rotate-180" />
            <span className="text-foreground">{script.title}</span>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
                {script.thumbnail ? (
                  <img
                    src={script.thumbnail}
                    alt={script.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                    <span className="text-6xl font-bold text-muted-foreground/30">RS</span>
                  </div>
                )}
                
                <div className="absolute right-4 top-4 flex flex-wrap gap-2">
                  {script.isNew && (
                    <Badge className="bg-blue-600">جديد</Badge>
                  )}
                  {script.isBumped && (
                    <Badge className="bg-orange-500">
                      <TrendingUp className="ml-1 h-3 w-3" />
                      مرفوع
                    </Badge>
                  )}
                  {script.rating && script.rating > 0 && (
                    <Badge className={script.rating >= 90 ? "bg-green-600" : script.rating >= 50 ? "bg-yellow-600" : "bg-red-600"}>
                      {script.rating}%
                    </Badge>
                  )}
                </div>

                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  {script.hasKeySystem && (
                    <Badge variant="secondary">
                      <Key className="ml-1 h-3 w-3" />
                      نظام مفتاح
                    </Badge>
                  )}
                  {script.isMobileFriendly && (
                    <Badge variant="secondary">
                      <Smartphone className="ml-1 h-3 w-3" />
                      موبايل
                    </Badge>
                  )}
                  {script.isPaid && (
                    <Badge className="bg-amber-600">
                      <Crown className="ml-1 h-3 w-3" />
                      مدفوع
                    </Badge>
                  )}
                </div>
              </div>

              <div>
                <h1 className="text-2xl font-bold mb-2">{script.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {formatViews(script.views)} مشاهدة
                  </span>
                  <button
                    onClick={handleLike}
                    disabled={likeMutation.isPending}
                    className="flex items-center gap-1 hover:text-red-500 transition-colors"
                  >
                    <Heart
                      className={`h-4 w-4 ${likeData?.isLiked ? "fill-red-500 text-red-500" : ""}`}
                    />
                    {script.likes || 0} إعجاب
                  </button>
                  <span>{formatTimeAgo(script.createdAt)}</span>
                </div>
              </div>

              <Tabs defaultValue="code" className="w-full">
                <TabsList className="w-full justify-start bg-muted/50">
                  <TabsTrigger value="code" className="gap-2">
                    <Code2 className="h-4 w-4" />
                    الكود
                  </TabsTrigger>
                  <TabsTrigger value="description" className="gap-2">
                    <FileText className="h-4 w-4" />
                    الوصف
                  </TabsTrigger>
                  <TabsTrigger value="comments" className="gap-2">
                    <MessageSquare className="h-4 w-4" />
                    التعليقات ({comments?.length || 0})
                  </TabsTrigger>
                  <TabsTrigger value="stats" className="gap-2">
                    <BarChart3 className="h-4 w-4" />
                    الإحصائيات
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="code" className="mt-4">
                  <Card className="p-4 bg-card border-card-border">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-muted-foreground">Lua Script</span>
                      <Button variant="outline" size="sm" onClick={handleCopyCode}>
                        <Copy className="ml-2 h-4 w-4" />
                        نسخ الكود
                      </Button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg bg-muted/50 p-4 text-sm font-mono text-foreground scrollbar-thin" dir="ltr">
                      <code>{script.code}</code>
                    </pre>
                  </Card>
                </TabsContent>

                <TabsContent value="description" className="mt-4">
                  <Card className="p-6 bg-card border-card-border">
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {script.description || "لا يوجد وصف لهذا السكريبت."}
                    </p>
                  </Card>
                </TabsContent>

                <TabsContent value="comments" className="mt-4">
                  <Card className="p-6 bg-card border-card-border">
                    <form onSubmit={handleComment} className="mb-6">
                      <Textarea
                        placeholder={user ? "اكتب تعليقك هنا..." : "سجل الدخول للتعليق"}
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        className="mb-3"
                        disabled={!user}
                      />
                      <Button 
                        type="submit" 
                        disabled={!user || !commentText.trim() || commentMutation.isPending}
                      >
                        {commentMutation.isPending ? (
                          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="ml-2 h-4 w-4" />
                        )}
                        إرسال التعليق
                      </Button>
                    </form>

                    {comments && comments.length > 0 ? (
                      <div className="space-y-4">
                        {comments.map((comment) => (
                          <div key={comment.id} className="flex gap-3 p-3 rounded-lg bg-muted/30">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={comment.userAvatar || undefined} />
                              <AvatarFallback>{comment.username?.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold">@{comment.username}</span>
                                <span className="text-xs text-muted-foreground">
                                  {formatTimeAgo(comment.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground">{comment.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                        <p className="text-muted-foreground">لا توجد تعليقات بعد. كن أول من يعلق!</p>
                      </div>
                    )}
                  </Card>
                </TabsContent>

                <TabsContent value="stats" className="mt-4">
                  <Card className="p-6 bg-card border-card-border">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="text-center p-4 rounded-lg bg-muted/50">
                        <Eye className="mx-auto h-6 w-6 text-primary mb-2" />
                        <p className="text-2xl font-bold">{formatViews(script.views)}</p>
                        <p className="text-sm text-muted-foreground">مشاهدة</p>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-muted/50">
                        <Heart className="mx-auto h-6 w-6 text-red-500 mb-2" />
                        <p className="text-2xl font-bold">{script.likes || 0}</p>
                        <p className="text-sm text-muted-foreground">إعجاب</p>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-muted/50">
                        <TrendingUp className="mx-auto h-6 w-6 text-green-500 mb-2" />
                        <p className="text-2xl font-bold">{script.rating || 0}%</p>
                        <p className="text-sm text-muted-foreground">تقييم</p>
                      </div>
                    </div>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            <div className="space-y-6">
              <Card className="p-6 bg-card border-card-border">
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="h-14 w-14">
                    <AvatarImage src={script.authorAvatar || undefined} />
                    <AvatarFallback className="text-lg bg-muted">
                      {script.authorUsername?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">@{script.authorUsername}</span>
                      {script.isVerified && (
                        <CheckCircle2 className="h-4 w-4 text-blue-500" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">مطور سكريبتات</p>
                  </div>
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleFollow}
                  variant={followingData?.isFollowing ? "outline" : "default"}
                  disabled={followMutation.isPending}
                >
                  {followMutation.isPending ? (
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  ) : followingData?.isFollowing ? (
                    "إلغاء المتابعة"
                  ) : (
                    "متابعة"
                  )}
                </Button>
              </Card>

              <Card className="p-6 bg-card border-card-border">
                <h3 className="font-semibold mb-4">معلومات اللعبة</h3>
                <div className="flex items-center gap-3">
                  {script.gameIcon ? (
                    <img src={script.gameIcon} alt={script.gameName} className="h-12 w-12 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-lg font-bold text-muted-foreground">
                      {script.gameName?.substring(0, 2)}
                    </div>
                  )}
                  <div>
                    <p className="font-medium">{script.gameName}</p>
                    <p className="text-sm text-muted-foreground">روبلوكس</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-card border-card-border">
                <h3 className="font-semibold mb-4">إجراءات</h3>
                <div className="space-y-2">
                  <Button
                    className="w-full justify-start"
                    onClick={handleLike}
                    disabled={likeMutation.isPending}
                    variant={likeData?.isLiked ? "default" : "outline"}
                  >
                    <Heart className={`ml-2 h-4 w-4 ${likeData?.isLiked ? "fill-current" : ""}`} />
                    {likeData?.isLiked ? "إزالة الإعجاب" : "إضافة إعجاب"}
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={handleCopyCode}>
                    <Copy className="ml-2 h-4 w-4" />
                    نسخ الكود
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={handleShare}>
                    <Share2 className="ml-2 h-4 w-4" />
                    مشاركة
                  </Button>
                  <a 
                    href="https://discord.gg/e7wTfYD5vG" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full"
                  >
                    <Button variant="outline" className="w-full justify-start text-muted-foreground">
                      <Flag className="ml-2 h-4 w-4" />
                      إبلاغ
                    </Button>
                  </a>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
