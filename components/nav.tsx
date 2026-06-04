"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LogOut, Store, Users, LayoutDashboard, Settings } from "lucide-react";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/stores", label: "Stores", icon: Store },
];

const userLinks = [
  { href: "/stores", label: "Stores", icon: Store },
];

const ownerLinks = [
  { href: "/owner", label: "Dashboard", icon: LayoutDashboard },
];

export function Nav() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const links =
    user.role === "admin"
      ? adminLinks
      : user.role === "owner"
        ? ownerLinks
        : userLinks;

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2">
        <span className="font-heading text-sm font-medium text-primary">
          Roxiler
        </span>
        <nav className="flex flex-1 items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-1.5 rounded-none px-2.5 py-1.5 text-xs transition-colors hover:bg-muted",
                pathname === href
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-1.5 rounded-none px-2.5 py-1.5 text-xs transition-colors hover:bg-muted",
              pathname === "/settings"
                ? "bg-muted font-medium"
                : "text-muted-foreground"
            )}
          >
            <Settings className="size-3.5" />
            Settings
          </Link>
          <span className="text-xs text-muted-foreground">{user.email}</span>
          <Button variant="ghost" size="icon-sm" onClick={() => void logout()} title="Log out">
            <LogOut className="size-3.5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
