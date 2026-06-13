import React from 'react';
import { Bell, Search, Zap, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/50 px-6 py-3"
      style={{ background: 'hsl(var(--background)/0.8)', backdropFilter: 'blur(20px)' }}
    >
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-80 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
          <Input
            placeholder="Search transactions, invoices, reports..."
            className="pl-10 h-9 bg-secondary/50 border-border/40 focus-visible:ring-1 focus-visible:bg-card text-sm rounded-xl transition-all placeholder:text-muted-foreground/40"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground/40 bg-secondary rounded px-1.5 py-0.5 hidden sm:flex items-center">⌘K</kbd>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-1.5">
          {/* AI badge */}
          <div className="hidden md:flex items-center gap-1.5 bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-200/60 text-indigo-700 rounded-full px-3 py-1.5">
            <Zap className="w-3 h-3 fill-indigo-500 text-indigo-500" />
            <span className="text-[11px] font-bold tracking-wide">AI Powered</span>
          </div>

          <div className="w-px h-5 bg-border/60 mx-1" />

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-xl hover:bg-secondary/70">
            <Bell className="w-4 h-4 text-muted-foreground" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-background animate-pulse" />
          </Button>

          <div className="w-px h-5 bg-border/60 mx-1" />

          {/* User avatar */}
          <button className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-secondary/60 transition-colors group">
            <Avatar className="w-8 h-8 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-violet-700 text-white text-xs font-bold">CF</AvatarFallback>
            </Avatar>
            <div className="hidden md:block text-left">
              <p className="text-[13px] font-semibold leading-tight">CFO Admin</p>
              <p className="text-[11px] text-muted-foreground leading-tight">Administrator</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground/50 hidden md:block" />
          </button>
        </div>
      </div>
    </header>
  );
}