"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ReactNode } from "react"

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
    items: {
        href: string
        title: string
        icon: ReactNode
    }[]
}

export function SidebarNav({ className, items, ...props }: SidebarNavProps) {
    const pathname = usePathname()

    return (
        <nav
            className={cn(
                "flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-2",
                className
            )}
            {...props}
        >
            {items.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                        "justify-start flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 group relative overflow-hidden",
                        pathname === item.href
                            ? "bg-[#FF4D29]/10 text-[#FF4D29] shadow-[0_0_15px_rgba(255,77,41,0.1)] border border-[#FF4D29]/20"
                            : "text-white/60 hover:text-white hover:bg-white/5 border border-transparent",
                    )}
                >
                    {pathname === item.href && (
                        <div className="absolute inset-0 bg-gradient-to-r from-[#FF4D29]/10 to-transparent opacity-50" />
                    )}
                    <span className="relative z-10 flex items-center gap-3">
                        {item.icon}
                        {item.title}
                    </span>
                </Link>
            ))}
        </nav>
    )
}

