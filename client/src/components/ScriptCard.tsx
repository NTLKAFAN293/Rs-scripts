import { Link } from "wouter";
import { Eye, Heart, Key, Smartphone, CheckCircle2, Crown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Script } from "@shared/schema";

interface ScriptCardProps {
  script: Script;
}

function formatTimeAgo(date: Date | null): string {
  if (!date) return "منذ فترة";
  
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
  if (diffHours < 24) return `منذ ${diffHours} ساعة`;
  if (diffDays < 7) return `منذ ${diffDays} يوم`;
  if (diffWeeks < 4) return `منذ ${diffWeeks} أسبوع`;
  return `منذ ${diffMonths} شهر`;
}

function formatViews(views: number | null): string {
  if (!views) return "0";
  if (views >= 1000000) return `${(views / 1000000).toFixed(2)}م`;
  if (views >= 1000) return `${(views / 1000).toFixed(2)}ك`;
  return views.toString();
}

export function ScriptCard({ script }: ScriptCardProps) {
  const authorInitials = script.authorUsername?.substring(0, 2).toUpperCase() || "؟";

  return (
    <Link href={`/script/${script.id}`}>
      <Card
        className="group cursor-pointer overflow-visible bg-card border-card-border transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:-translate-y-1"
        data-testid={`card-script-${script.id}`}
      >
        <div className="relative aspect-video overflow-hidden rounded-t-md">
          {script.thumbnail ? (
            <img
              src={script.thumbnail}
              alt={script.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted/50">
              <span className="text-4xl font-bold text-muted-foreground/30">RS</span>
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          
          <div className="absolute right-2 top-2 flex flex-col gap-1.5">
            {script.isNew && (
              <Badge variant="default" className="bg-blue-600 hover:bg-blue-600 text-xs">
                جديد
              </Badge>
            )}
            {script.isBumped && (
              <Badge variant="default" className="bg-orange-500 hover:bg-orange-500 text-xs">
                <TrendingUp className="ml-1 h-3 w-3" />
                مرفوع
              </Badge>
            )}
            {script.rating && script.rating > 0 && (
              <Badge 
                variant="default" 
                className={`text-xs ${
                  script.rating >= 90 ? "bg-green-600 hover:bg-green-600" : 
                  script.rating >= 50 ? "bg-yellow-600 hover:bg-yellow-600" : 
                  "bg-red-600 hover:bg-red-600"
                }`}
              >
                {script.rating}%
              </Badge>
            )}
          </div>

          <div className="absolute left-2 top-2 flex flex-col gap-1.5">
            {script.hasKeySystem && (
              <Badge variant="secondary" className="text-xs bg-muted/90">
                <Key className="ml-1 h-3 w-3" />
                مفتاح
              </Badge>
            )}
            {script.isMobileFriendly && (
              <Badge variant="secondary" className="text-xs bg-muted/90">
                <Smartphone className="ml-1 h-3 w-3" />
                موبايل
              </Badge>
            )}
            {script.isPaid && (
              <Badge variant="secondary" className="text-xs bg-amber-600/90 text-white">
                <Crown className="ml-1 h-3 w-3" />
                مدفوع
              </Badge>
            )}
          </div>
        </div>

        <div className="p-4">
          <div className="mb-3 flex items-start gap-3">
            {script.gameIcon ? (
              <img
                src={script.gameIcon}
                alt={script.gameName}
                className="h-10 w-10 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-sm font-bold text-muted-foreground">
                {script.gameName?.substring(0, 2) || "؟"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground truncate mb-0.5">{script.gameName}</p>
              <h3 className="font-semibold text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                {script.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={script.authorAvatar || undefined} />
                <AvatarFallback className="text-[10px] bg-muted">{authorInitials}</AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground truncate max-w-[80px]">
                  @{script.authorUsername}
                </span>
                {script.isVerified && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {formatViews(script.views)}
              </span>
              {script.likes && script.likes > 0 && (
                <span className="flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5" />
                  {script.likes}
                </span>
              )}
            </div>
          </div>

          <p className="mt-2 text-[11px] text-muted-foreground/70">
            {formatTimeAgo(script.createdAt)}
          </p>
        </div>
      </Card>
    </Link>
  );
}

export function ScriptCardSkeleton() {
  return (
    <Card className="overflow-hidden bg-card border-card-border">
      <div className="aspect-video bg-muted shimmer" />
      <div className="p-4">
        <div className="mb-3 flex items-start gap-3">
          <div className="h-10 w-10 rounded-lg bg-muted shimmer" />
          <div className="flex-1">
            <div className="mb-1 h-3 w-16 rounded bg-muted shimmer" />
            <div className="h-4 w-full rounded bg-muted shimmer" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-muted shimmer" />
            <div className="h-3 w-16 rounded bg-muted shimmer" />
          </div>
          <div className="h-3 w-12 rounded bg-muted shimmer" />
        </div>
      </div>
    </Card>
  );
}
