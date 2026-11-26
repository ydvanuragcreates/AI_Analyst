"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { DatasetSearch } from "@/components/layout/dataset-search";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home" },
  { href: "/datasets", label: "Datasets" },
  { href: "/analyses", label: "Briefings" },
] as const;

/**
 * A newspaper-style masthead instead of a sidebar: the app has three
 * destinations, so a top bar keeps the full page width for the work and
 * there is no collapsed/expanded/mobile-drawer state to manage.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <header className="rule-double shrink-0 bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-8">
          <Link href="/dashboard" className="shrink-0 font-serif text-[22px] font-medium tracking-tight">
            AI Data <span className="italic text-primary">Analyst</span>
          </Link>

          <nav className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap border-b-2 px-2.5 py-1.5 text-sm transition-colors",
                    isActive ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden md:block">
              <DatasetSearch />
            </div>
            <ThemeSwitch />
          </div>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
