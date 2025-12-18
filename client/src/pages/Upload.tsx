import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { z } from "zod";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Upload as UploadIcon, Code2, Image, Loader2, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";

const uploadFormSchema = z.object({
  title: z.string().min(3, "العنوان يجب أن يكون 3 أحرف على الأقل").max(100, "العنوان طويل جداً"),
  gameName: z.string().min(2, "اسم اللعبة مطلوب"),
  code: z.string().min(10, "الكود يجب أن يكون 10 أحرف على الأقل"),
  description: z.string().optional(),
  thumbnail: z.string().optional(),
  hasKeySystem: z.boolean().default(false),
  isMobileFriendly: z.boolean().default(false),
});

type UploadFormValues = z.infer<typeof uploadFormSchema>;

export default function Upload() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, isLoading } = useAuth();

  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      title: "",
      gameName: "",
      code: "",
      description: "",
      thumbnail: "",
      hasKeySystem: false,
      isMobileFriendly: false,
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: UploadFormValues) => {
      const response = await apiRequest("POST", "/api/scripts", data);
      return response;
    },
    onSuccess: () => {
      toast({
        title: "تم الرفع بنجاح",
        description: "تم رفع السكريبت الخاص بك بنجاح",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/scripts"] });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "فشل الرفع",
        description: "حدث خطأ أثناء رفع السكريبت. حاول مرة أخرى.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: UploadFormValues) => {
    uploadMutation.mutate(data);
  };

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
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-8">
          <Card className="w-full max-w-md p-6 bg-card border-card-border text-center">
            <LogIn className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
            <h1 className="text-2xl font-bold mb-2">تسجيل الدخول مطلوب</h1>
            <p className="text-muted-foreground mb-6">
              يجب عليك تسجيل الدخول لرفع السكريبتات
            </p>
            <div className="flex gap-3 justify-center">
              <Link href="/login">
                <Button>تسجيل الدخول</Button>
              </Link>
              <Link href="/register">
                <Button variant="outline">إنشاء حساب</Button>
              </Link>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">رفع سكريبت جديد</h1>
            <p className="text-muted-foreground">شارك سكريبتك مع مجتمع آر سكريبتس</p>
          </div>

          <Card className="p-6 bg-card border-card-border">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>عنوان السكريبت</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="مثال: سكريبت أوتو فارم للعبة..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gameName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>اسم اللعبة</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="مثال: Blox Fruits"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        اسم لعبة روبلوكس التي يعمل عليها السكريبت
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="thumbnail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Image className="h-4 w-4" />
                        صورة السكريبت (اختياري)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://example.com/image.jpg"
                          dir="ltr"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        رابط صورة لعرضها مع السكريبت بدلاً من الصورة الافتراضية
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Code2 className="h-4 w-4" />
                        الكود
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="الصق كود Lua هنا..."
                          className="min-h-[200px] font-mono text-sm"
                          dir="ltr"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الوصف (اختياري)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="وصف مختصر عن السكريبت ومميزاته..."
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-6 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="hasKeySystem"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border border-card-border p-4">
                        <div>
                          <FormLabel className="text-base">نظام مفتاح</FormLabel>
                          <FormDescription>
                            هل يتطلب السكريبت مفتاح تفعيل؟
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isMobileFriendly"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border border-card-border p-4">
                        <div>
                          <FormLabel className="text-base">متوافق مع الموبايل</FormLabel>
                          <FormDescription>
                            هل يعمل على أجهزة الموبايل؟
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={uploadMutation.isPending}
                  >
                    {uploadMutation.isPending ? (
                      <>
                        <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                        جاري الرفع...
                      </>
                    ) : (
                      <>
                        <UploadIcon className="ml-2 h-4 w-4" />
                        رفع السكريبت
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/")}
                  >
                    إلغاء
                  </Button>
                </div>
              </form>
            </Form>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
