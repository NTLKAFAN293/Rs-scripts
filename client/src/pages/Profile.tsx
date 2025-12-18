import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Save, LogOut, Shield, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, isLoading, updateProfile, logout, isAdmin } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setAvatarUrl(user.avatar || "");
    }
  }, [user]);

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [isLoading, user, setLocation]);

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

  if (!user) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    const result = await updateProfile({
      username: username !== user.username ? username : undefined,
      avatar: avatarUrl !== user.avatar ? avatarUrl : undefined,
    });
    
    if (result.success) {
      toast({
        title: "تم التحديث",
        description: "تم تحديث ملفك الشخصي بنجاح",
      });
    } else {
      toast({
        title: "فشل التحديث",
        description: result.error,
        variant: "destructive",
      });
    }
    
    setIsSaving(false);
  };

  const handleLogout = async () => {
    await logout();
    toast({
      title: "تم تسجيل الخروج",
      description: "نراك قريباً!",
    });
    setLocation("/");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">إعدادات الحساب</h1>
            <p className="text-muted-foreground">إدارة ملفك الشخصي ومعلومات حسابك</p>
          </div>

          <div className="space-y-6">
            <Card className="p-6 bg-card border-card-border">
              <div className="flex items-center gap-4 mb-6">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={avatarUrl || undefined} />
                  <AvatarFallback className="text-2xl bg-muted">
                    {user.username?.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-semibold">@{user.username}</span>
                    {user.isVerified && (
                      <CheckCircle2 className="h-5 w-5 text-blue-500" />
                    )}
                    {isAdmin && (
                      <Shield className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <p className="text-muted-foreground">
                    {isAdmin ? "مدير الموقع" : "عضو"}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="username">اسم المستخدم</Label>
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="اسم المستخدم"
                  />
                </div>

                <div>
                  <Label htmlFor="avatar">رابط صورة الحساب</Label>
                  <Input
                    id="avatar"
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                    dir="ltr"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    أدخل رابط صورة من الإنترنت
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      جاري الحفظ...
                    </>
                  ) : (
                    <>
                      <Save className="ml-2 h-4 w-4" />
                      حفظ التغييرات
                    </>
                  )}
                </Button>
              </form>
            </Card>

            {isAdmin && (
              <Card className="p-6 bg-card border-card-border">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-red-500" />
                  لوحة الإدارة
                </h3>
                <p className="text-muted-foreground mb-4">
                  أنت مسجل كمدير. يمكنك حذف السكريبتات وحظر المستخدمين وتوثيق الحسابات.
                </p>
                <Button variant="outline" onClick={() => setLocation("/admin")}>
                  الذهاب للوحة الإدارة
                </Button>
              </Card>
            )}

            <Card className="p-6 bg-card border-card-border border-red-500/20">
              <h3 className="text-lg font-semibold mb-4 text-red-500">تسجيل الخروج</h3>
              <p className="text-muted-foreground mb-4">
                سيتم تسجيل خروجك من حسابك.
              </p>
              <Button variant="destructive" onClick={handleLogout}>
                <LogOut className="ml-2 h-4 w-4" />
                تسجيل الخروج
              </Button>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
