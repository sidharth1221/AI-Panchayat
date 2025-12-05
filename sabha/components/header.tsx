"use client"

import { useTheme } from "next-themes"
import { Moon, Sun, LogOut } from "lucide-react"
import { createBrowserClient } from '@supabase/ssr'
import { User } from '@supabase/supabase-js'
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export function Header() {
    const { theme, setTheme } = useTheme()
    const [user, setUser] = useState<User | null>(null)
    const router = useRouter()

    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
        }
        getUser()
    }, [supabase.auth])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push("/login")
    }

    return (
        <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center text-white font-bold">
                        AI
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                        Panchayat
                    </span>
                </Link>

                {/* Actions */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        className="p-2 rounded-full hover:bg-muted transition-colors"
                        aria-label="Toggle Theme"
                    >
                        <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    </button>

                    {user ? (
                        <div className="flex items-center gap-3">
                            <Link href="/settings" className="hidden md:block text-sm font-medium hover:text-primary">
                                Settings
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="p-2 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors"
                                title="Logout"
                            >
                                <LogOut className="h-5 w-5" />
                            </button>
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20">
                                {user.email?.[0].toUpperCase()}
                            </div>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium transition-colors"
                        >
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </header>
    )
}
