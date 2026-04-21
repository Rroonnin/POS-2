"use client";

import { Bell, Sun, Moon, Wifi, WifiOff, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/stores";
import { useEffect, useState } from "react";

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  showSearch?: boolean;
  onSearch?: (q: string) => void;
  actions?: React.ReactNode;
}

export function AppHeader({ title, subtitle, showSearch, onSearch, actions }: AppHeaderProps) {
  const { user, logout } = useAuthStore();
  const [isDark, setIsDark] = useState(true);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const el = document.documentElement;
    setIsDark(el.classList.contains("dark"));
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const toggleTheme = () => {
    const el = document.documentElement;
    el.classList.toggle("dark");
    setIsDark(el.classList.contains("dark"));
  };

  return (
    <header className="h-14 border-b border-border bg-background/95 backdrop-blur-sm flex items-center gap-3 px-4 md:px-6 shrink-0 z-10">
      <div className="flex-1 min-w-0">
        {title && (
          <div>
            <h1 className="text-base font-semibold text-foreground leading-none">{title}</h1>
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
        )}
        {showSearch && (
          <div className="relative max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              placeholder="Cari..."
              className="pl-8 h-8 text-sm bg-secondary"
              onChange={(e) => onSearch?.(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {/* Online/Offline indicator */}
        <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${isOnline ? "text-success bg-success/10" : "text-destructive bg-destructive/10"}`}>
          {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          <span className="hidden sm:inline">{isOnline ? "Online" : "Offline"}</span>
        </div>

        {/* Theme toggle */}
        <Button variant="ghost" size="icon" className="w-8 h-8" onClick={toggleTheme}>
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="w-8 h-8 relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-destructive" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <div className="px-3 py-2 border-b border-border">
              <p className="text-sm font-semibold">Notifikasi</p>
            </div>
            <div className="py-1">
              <DropdownMenuItem className="flex flex-col items-start gap-0.5 py-2">
                <div className="flex items-center gap-2 w-full">
                  <Badge variant="secondary" className="text-[10px]">Stok</Badge>
                  <span className="text-xs font-medium">Stok Matcha Latte menipis</span>
                </div>
                <span className="text-[10px] text-muted-foreground pl-1">Tersisa 5 porsi — 10 menit lalu</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex flex-col items-start gap-0.5 py-2">
                <div className="flex items-center gap-2 w-full">
                  <Badge className="text-[10px] bg-success/20 text-success border-0">Pesanan</Badge>
                  <span className="text-xs font-medium">47 transaksi hari ini</span>
                </div>
                <span className="text-[10px] text-muted-foreground pl-1">Target harian 50 — hampir tercapai</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {actions}

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 gap-2 px-2 text-xs">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                {user?.name?.[0] ?? "U"}
              </div>
              <span className="hidden md:inline max-w-[100px] truncate">{user?.name}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-3 py-2">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role?.replace("_", " ")}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><a href="/settings">Pengaturan</a></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">Keluar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
