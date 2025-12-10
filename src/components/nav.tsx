'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Castle, LayoutDashboard, Puzzle, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Nav() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  // Don't show nav on login page
  if (pathname === '/auth/login' || pathname === '/auth/signup') return null

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  const links = [
    { href: '/', label: 'Home', icon: Castle },
    { href: '/dashboard', label: 'Analysis', icon: LayoutDashboard },
    { href: '/dashboard/puzzles', label: 'Puzzles', icon: Puzzle },
  ]

  return (
    <nav className="border-b bg-white dark:bg-slate-950 px-4 py-3 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-bold text-xl flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Castle className="w-6 h-6" />
            <span className="hidden sm:inline">Nimbus AI</span>
          </Link>
          
          <div className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link 
                key={href} 
                href={href}
              >
                <Button 
                    variant={pathname === href ? "secondary" : "ghost"}
                    size="sm"
                    className={cn(
                        "gap-2",
                        pathname === href && "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300"
                    )}
                >
                    <Icon className="w-4 h-4" />
                    <span className="hidden md:inline">{label}</span>
                </Button>
              </Link>
            ))}
          </div>
        </div>

        <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-muted-foreground hover:text-red-500">
          <LogOut className="w-4 h-4 mr-2" />
          <span className="hidden sm:inline">Sign Out</span>
        </Button>
      </div>
    </nav>
  )
}
