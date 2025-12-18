import { Search, Code2, Library, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { SiteStats } from "@shared/schema";

interface HeroProps {
  stats: SiteStats;
  onSearch: (query: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function Hero({ stats, onSearch, searchQuery, onSearchChange }: HeroProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  const features = [
    {
      icon: Code2,
      title: "إدارة السكريبتات",
      description: "لوحة تحكم متطورة لتنظيم سكريبتاتك والتحكم بها بسهولة",
    },
    {
      icon: Library,
      title: "مكتبة ضخمة",
      description: "ثلاث سنوات من السكريبتات المنتقاة لجميع ألعاب روبلوكس",
    },
    {
      icon: Filter,
      title: "فلترة متقدمة",
      description: "ابحث حسب اللعبة، التوافق مع الموبايل، ونظام المفاتيح",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background via-background to-muted/20">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50" />
      
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span>المستخدمون المسجلون: <strong className="text-foreground">{stats.registeredUsers.toLocaleString('ar-EG')}</strong></span>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            <span>الزوار: <strong className="text-foreground">{stats.guests.toLocaleString('ar-EG')}</strong></span>
          </div>
        </div>

        <div className="text-center">
          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            <span className="text-gradient">اكتشف سكريبتات روبلوكس</span>
            <br />
            <span className="text-foreground">بكل سهولة</span>
          </h1>
          
          <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground leading-relaxed">
            آر سكريبتس هي المنصة الأولى للعثور على سكريبتات روبلوكس المجانية لجميع الألعاب،
            وتوفر مركزًا للمبدعين لبناء محفظة البرمجة الخاصة بهم.
          </p>

          <form onSubmit={handleSubmit} className="mx-auto mb-16 max-w-xl">
            <div className="relative">
              <Search className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="ابحث عن سكريبتات، ألعاب، أو مطورين..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="h-14 w-full rounded-xl pr-12 text-lg bg-card border-card-border shadow-lg focus:ring-2 focus:ring-primary/50"
                data-testid="input-hero-search"
              />
              <Button
                type="submit"
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-lg"
                data-testid="button-hero-search"
              >
                بحث
              </Button>
            </div>
          </form>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group rounded-xl bg-card/50 border border-card-border p-6 text-right transition-all hover:bg-card hover:border-primary/30 hover:shadow-lg"
                data-testid={`card-feature-${index}`}
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
