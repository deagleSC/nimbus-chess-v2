'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2 } from 'lucide-react'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const router = useRouter()
  // Create client once
  const [supabase] = useState(() => createClient())

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser()
        console.log('AuthGuard: User check', { user, error })
        
        if (error || !user) {
          console.log('AuthGuard: Redirecting to /auth/login')
          router.replace('/auth/login') // Use replace to prevent back navigation
        } else {
          console.log('AuthGuard: Authenticated')
          setAuthenticated(true)
          setLoading(false)
        }
      } catch (e) {
          console.error('AuthGuard: Error checking user', e)
          router.replace('/auth/login')
      }
    }
    
    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        console.log('AuthGuard: Auth change', event, session)
        if (event === 'SIGNED_OUT' || !session) {
            router.replace('/auth/login')
        }
    })

    return () => {
        subscription.unsubscribe()
    }
  }, [router, supabase])

  if (loading) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-slate-950">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
    )
  }

  if (!authenticated) {
      return null // Will redirect
  }

  return <>{children}</>
}
