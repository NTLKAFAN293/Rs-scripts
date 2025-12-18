import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Ban, CheckCircle2, Trash2, Users, Code2, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Script } from "@shared/schema";

interface AdminUser {
  id: string;
  username: string;
  avatar: string | null;
  role: string;
  isVerified: boolean;
  isBanned: boolean;
  createdAt: string;
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const { user, isAdmin, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      setLocation("/");
    }
  }, [isLoading, user, isAdmin, setLocation]);

  const { data: users, isLoading: usersLoading } = useQuery<AdminUser[]>({
    queryKey: ["/api/admin/users"],
    enabled: !isLoading && isAdmin,
  });

  const { data: scriptsData, isLoading: scriptsLoading } = useQuery<{ scripts: Script[] }>({
    queryKey: ["/api/scripts"],
    enabled: !isLoading && isAdmin,
  });

  const banMutation = useMutation({
    mutationFn: async ({ userId, banned }: { userId: string; banned: boolean }) => {
      return apiRequest("PATCH", `/api/admin/users/${userId}/ban`, { banned });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "تم التحديث", description: "تم تحديث حالة المستخدم" });
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ userId, verified }: { userId: string; verified: boolean }) => {
      return apiRequest("PATCH", `/api/admin/users/${userId}/verify`, { verified });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "تم التحديث", description: "تم تحديث حالة التوثيق" });
    },
  });

  const deleteScriptMutation = useMutation({
    mutationFn: async (scriptId: string) => {
      return apiRequest("DELETE", `/api/scripts/${scriptId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scripts"] });
      toast({ title: "تم الحذف", description: "تم حذف السكريبت بنجاح" });
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center gap-3">
            <Shield className="h-8 w-8 text-red-500" />
            <div>
              <h1 className="text-3xl font-bold">لوحة الإدارة</h1>
              <p className="text-muted-foreground">إدارة المستخدمين والسكريبتات</p>
            </div>
          </div>

          <Tabs defaultValue="users" className="w-full">
            <TabsList className="w-full justify-start bg-muted/50 mb-6">
              <TabsTrigger value="users" className="gap-2">
                <Users className="h-4 w-4" />
                المستخدمين ({users?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="scripts" className="gap-2">
                <Code2 className="h-4 w-4" />
                السكريبتات ({scriptsData?.scripts?.length || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="users">
              <Card className="p-6 bg-card border-card-border">
                {usersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {users?.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-card-border"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarImage src={u.avatar || undefined} />
                            <AvatarFallback>{u.username?.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">@{u.username}</span>
                              {u.role === "admin" && <Badge variant="destructive">مدير</Badge>}
                              {u.isVerified && <Badge variant="secondary">موثق</Badge>}
                              {u.isBanned && <Badge variant="outline" className="text-red-500">محظور</Badge>}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              انضم: {new Date(u.createdAt).toLocaleDateString("ar-EG")}
                            </p>
                          </div>
                        </div>
                        
                        {u.role !== "admin" && (
                          <div className="flex gap-2">
                            <Button
                              variant={u.isVerified ? "outline" : "default"}
                              size="sm"
                              onClick={() => verifyMutation.mutate({ userId: u.id, verified: !u.isVerified })}
                              disabled={verifyMutation.isPending}
                            >
                              <CheckCircle2 className="h-4 w-4 ml-1" />
                              {u.isVerified ? "إلغاء التوثيق" : "توثيق"}
                            </Button>
                            <Button
                              variant={u.isBanned ? "outline" : "destructive"}
                              size="sm"
                              onClick={() => banMutation.mutate({ userId: u.id, banned: !u.isBanned })}
                              disabled={banMutation.isPending}
                            >
                              <Ban className="h-4 w-4 ml-1" />
                              {u.isBanned ? "إلغاء الحظر" : "حظر"}
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </TabsContent>

            <TabsContent value="scripts">
              <Card className="p-6 bg-card border-card-border">
                {scriptsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {scriptsData?.scripts?.map((script) => (
                      <div
                        key={script.id}
                        className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-card-border"
                      >
                        <div>
                          <p className="font-semibold">{script.title}</p>
                          <p className="text-sm text-muted-foreground">
                            بواسطة @{script.authorUsername} | {script.gameName}
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteScriptMutation.mutate(script.id)}
                          disabled={deleteScriptMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 ml-1" />
                          حذف
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
