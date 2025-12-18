import { Home, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

type TabType = "recent" | "trending" | "following";

interface TabNavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  totalScripts?: number;
}

export function TabNavigation({ activeTab, onTabChange, totalScripts }: TabNavigationProps) {
  const tabs = [
    { id: "recent" as TabType, label: "الرئيسية", icon: Home },
    { id: "trending" as TabType, label: "الأكثر رواجاً", icon: TrendingUp },
    { id: "following" as TabType, label: "المتابعات", icon: Users },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {tabs.map((tab) => (
        <Button
          key={tab.id}
          variant={activeTab === tab.id ? "default" : "ghost"}
          size="sm"
          onClick={() => onTabChange(tab.id)}
          className="gap-2"
          data-testid={`button-tab-${tab.id}`}
        >
          <tab.icon className="h-4 w-4" />
          {tab.label}
        </Button>
      ))}
      
      {totalScripts !== undefined && (
        <span className="mr-auto text-sm text-muted-foreground">
          {totalScripts.toLocaleString('ar-EG')} سكريبت
        </span>
      )}
    </div>
  );
}
