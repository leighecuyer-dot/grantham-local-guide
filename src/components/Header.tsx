import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Plus, ChevronDown, MapPin, ArrowRight, Facebook } from "lucide-react";
import { FACEBOOK_PAGE_URL } from "@/config/site";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTown, TOWNS } from "@/contexts/TownContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export const LogoMark = ({ className }: { className?: string }) => (
  <span
    className={cn(
      "flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm",
      className
    )}
    aria-hidden="true"
  >
    <MapPin className="h-[18px] w-[18px]" strokeWidth={2.2} />
  </span>
);

const TownSwitcher = () => {
  const { town, townSlug } = useTown();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
        aria-label={`Change town, currently ${town.name}`}
      >
        {town.name}
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {TOWNS.map((t) => (
          <DropdownMenuItem key={t.slug} asChild>
            <Link to={`/${t.slug}`} className={cn(t.slug === townSlug && "font-semibold text-primary")}>
              {t.name}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { townSlug } = useTown();

  const navLinks = [
    { href: `/${townSlug}`, label: "Home" },
    { href: `/${townSlug}/categories`, label: "Browse" },
    { href: `/${townSlug}/local-guides`, label: "Local Guides" },
    { href: `/${townSlug}/advertise`, label: "For Businesses" },
    { href: `/${townSlug}/about`, label: "About" },
    { href: `/${townSlug}/contact`, label: "Contact" },
  ];

  const isActive = (href: string) =>
    href === `/${townSlug}`
      ? location.pathname === `/${townSlug}` || location.pathname === `/${townSlug}/`
      : location.pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="container flex h-14 md:h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={`/${townSlug}`} className="flex items-center gap-2.5 rounded-full" aria-label="Discover Local home">
            <LogoMark />
            <span className="font-display text-lg md:text-xl font-semibold tracking-tight text-foreground whitespace-nowrap">
              Discover Local
            </span>
          </Link>
          <TownSwitcher />
        </div>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "px-3 py-2 text-sm font-medium rounded-full transition-colors",
                isActive(link.href)
                  ? "text-primary bg-secondary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/70"
              )}
            >
              {link.label}
            </Link>
          ))}
          {FACEBOOK_PAGE_URL && (
            <a href={FACEBOOK_PAGE_URL} target="_blank" rel="noopener noreferrer" aria-label="Discover Local on Facebook" className="ml-1 flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground">
              <Facebook className="h-4 w-4" />
            </a>
          )}
          <Button asChild className="ml-2 rounded-full h-9 px-4" size="sm">
            <Link to={`/${townSlug}/add-listing`}>
              <Plus className="w-4 h-4 mr-1" />
              List your business
            </Link>
          </Button>
        </nav>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden min-h-11 min-w-11 rounded-full" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[86vw] max-w-sm bg-background p-0 flex flex-col">
            <SheetHeader className="px-6 pt-6 pb-4 border-b border-border text-left">
              <SheetTitle className="flex items-center gap-2.5 font-display text-xl">
                <LogoMark /> Discover Local
              </SheetTitle>
            </SheetHeader>
            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between px-4 py-3.5 rounded-xl font-display text-lg transition-colors",
                    isActive(link.href) ? "bg-secondary text-primary" : "text-foreground hover:bg-secondary/70"
                  )}
                >
                  {link.label}
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              ))}
              <div className="mt-6 px-4">
                <p className="eyebrow mb-3">Choose a town</p>
                <div className="flex flex-wrap gap-2">
                  {TOWNS.map((t) => (
                    <Link
                      key={t.slug}
                      to={`/${t.slug}`}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-sm",
                        t.slug === townSlug ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"
                      )}
                    >
                      {t.name}
                    </Link>
                  ))}
                </div>
              </div>
            </nav>
            {FACEBOOK_PAGE_URL && (
              <a href={FACEBOOK_PAGE_URL} target="_blank" rel="noopener noreferrer" className="mx-7 mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                <Facebook className="h-4 w-4" /> Follow us on Facebook
              </a>
            )}
            <div className="p-4 border-t border-border pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <Button asChild className="w-full h-12 rounded-full">
                <Link to={`/${townSlug}/add-listing`} onClick={() => setIsOpen(false)}>
                  List your business
                </Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default Header;
