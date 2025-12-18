import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { TabNavigation } from "@/components/TabNavigation";
import { ScriptFilters } from "@/components/ScriptFilters";
import { ScriptGrid } from "@/components/ScriptGrid";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { Link } from "wouter";
import type { Script, ScriptFilters as FiltersType, PaginatedScripts, SiteStats } from "@shared/schema";

type TabType = "recent" | "trending" | "following";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("recent");
  const [filters, setFilters] = useState<FiltersType>({ page: 1, limit: 20 });

  const { data: statsData } = useQuery<SiteStats>({
    queryKey: ["/api/stats"],
  });

  const { data: scriptsData, isLoading } = useQuery<PaginatedScripts>({
    queryKey: ["/api/scripts", { ...filters, tab: activeTab, search: searchQuery }],
  });

  const stats: SiteStats = statsData || {
    registeredUsers: 81,
    guests: 1989,
    totalScripts: 14069,
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setFilters((prev) => ({ ...prev, page: 1 }));
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setFilters((prev) => ({ ...prev, page: 1 }));
  };

  const handleFiltersChange = (newFilters: FiltersType) => {
    setFilters({ ...newFilters, page: 1 });
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header onSearch={handleSearch} searchQuery={searchQuery} />
      
      <main className="flex-1">
        <Hero
          stats={stats}
          onSearch={handleSearch}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold">أحدث السكريبتات</h2>
              <span className="text-sm text-muted-foreground">
                {stats.totalScripts.toLocaleString('ar-EG')} سكريبت
              </span>
            </div>
            <Link href="/upload">
              <Button data-testid="button-upload-main">
                <Upload className="ml-2 h-4 w-4" />
                رفع سكريبت
              </Button>
            </Link>
          </div>

          <div className="mb-6 flex flex-col gap-4 rounded-xl bg-card/50 border border-card-border p-4">
            <TabNavigation
              activeTab={activeTab}
              onTabChange={handleTabChange}
              totalScripts={scriptsData?.total}
            />
            <div className="border-t border-border pt-4">
              <ScriptFilters filters={filters} onFiltersChange={handleFiltersChange} />
            </div>
          </div>

          <ScriptGrid
            scripts={scriptsData?.scripts || []}
            isLoading={isLoading}
            pagination={{
              page: scriptsData?.page || 1,
              totalPages: scriptsData?.totalPages || 1,
              onPageChange: handlePageChange,
            }}
            totalScripts={scriptsData?.total}
          />
        </section>
      </main>

      <Footer />
    </div>
  );
}
