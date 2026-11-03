import { Link, useLocation } from "react-router-dom";
import { Home, LayoutGrid, Search, Heart, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTown } from "@/contexts/TownContext";

const MobileBottomBar = () => {
  const { townSlug } = useTown();
  const { pathname, search } = useLocation();

  const items = [
    { href: `/${townSlug}`, label: "Home", icon: Home, active: pathname === `/${townSlug}` || pathname === `/${townSlug}/` },
    { href: `/${townSlug}/categories`, label: "Browse", icon: LayoutGrid, active: pathname.startsWith(`/${townSlug}/categor`) && !search.includes("focus=search") },
    { href: `/${townSlug}/categories?focus=search`, label: "Search", icon: Search, active: search.includes("focus=search") },
    { href: `/${townSlug}/favorites`, label: "Saved", icon: Heart, active: pathname.startsWith(`/${townSlug}/favorites`) },
  ];

  return (
    <nav
      aria-label="Quick navigation"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        {items.map(({ href, label, icon: Icon, active }) => (
          <Link
            key={label}
            to={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-1 h-full text-[11px] font-medium transition-colors",
              active ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className={cn("h-5 w-5", active && "fill-primary/10")} strokeWidth={active ? 2.4 : 1.9} />
            {label}
          </Link>
        ))}
        <Link
          to={`/${townSlug}/add-listing`}
          className="mx-1 flex flex-col items-center justify-center gap-0.5 h-12 rounded-2xl bg-primary text-primary-foreground text-[10.5px] font-semibold leading-tight shadow-md active:scale-95 transition-transform"
        >
          <Plus className="h-4 w-4" />
          List yours
        </Link>
      </div>
    </nav>
  );
};

export default MobileBottomBar;
