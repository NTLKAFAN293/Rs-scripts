import { Key, Smartphone, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ScriptFilters as FiltersType } from "@shared/schema";

interface ScriptFiltersProps {
  filters: FiltersType;
  onFiltersChange: (filters: FiltersType) => void;
}

export function ScriptFilters({ filters, onFiltersChange }: ScriptFiltersProps) {
  const filterOptions = [
    {
      key: "hasKeySystem" as const,
      label: "بدون مفتاح",
      icon: Key,
      activeValue: false,
    },
    {
      key: "isMobileFriendly" as const,
      label: "متوافق مع الموبايل",
      icon: Smartphone,
      activeValue: true,
    },
    {
      key: "isVerified" as const,
      label: "موثّق",
      icon: CheckCircle2,
      activeValue: true,
    },
  ];

  const activeFiltersCount = Object.entries(filters).filter(
    ([key, value]) => ["hasKeySystem", "isMobileFriendly", "isVerified"].includes(key) && value !== undefined
  ).length;

  const toggleFilter = (key: keyof FiltersType, value: boolean) => {
    const currentValue = filters[key];
    if (currentValue === value) {
      const { [key]: _, ...rest } = filters;
      onFiltersChange(rest);
    } else {
      onFiltersChange({ ...filters, [key]: value });
    }
  };

  const clearFilters = () => {
    const { search, tab, page, limit } = filters;
    onFiltersChange({ search, tab, page, limit });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {filterOptions.map((option) => {
        const isActive = filters[option.key] === option.activeValue;
        return (
          <Button
            key={option.key}
            variant={isActive ? "default" : "outline"}
            size="sm"
            onClick={() => toggleFilter(option.key, option.activeValue)}
            className={`gap-2 ${isActive ? "" : "text-muted-foreground"}`}
            data-testid={`button-filter-${option.key}`}
          >
            <option.icon className="h-4 w-4" />
            {option.label}
          </Button>
        );
      })}

      {activeFiltersCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="gap-1 text-muted-foreground"
          data-testid="button-clear-filters"
        >
          <X className="h-4 w-4" />
          مسح الفلاتر
          <Badge variant="secondary" className="mr-1 h-5 w-5 rounded-full p-0 text-xs">
            {activeFiltersCount}
          </Badge>
        </Button>
      )}
    </div>
  );
}
