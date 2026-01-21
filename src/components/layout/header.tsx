'use client';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserNav } from '@/components/user-nav';
import { usePathname } from 'next/navigation';

export function Header() {
  const pathname = usePathname();

  const getTitle = () => {
    if (pathname === '/summarizer') return 'Summarizer';
    if (pathname.startsWith('/tools')) return 'Tools';
    if (pathname.startsWith('/admin')) return 'Admin Panel';
    return 'Video Synopsis AI';
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <SidebarTrigger className="sm:hidden" />
      <div className="flex-1">
        <h1 className="font-headline text-lg font-semibold md:text-2xl sm:hidden">{getTitle()}</h1>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <UserNav />
      </div>
    </header>
  );
}
