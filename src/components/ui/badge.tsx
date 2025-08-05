// src/components/ui/badge.tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Sparkles } from "lucide-react"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:scale-105 shadow-lg hover:shadow-xl relative overflow-hidden group",
  {
    variants: {
      variant: {
        default: "border-transparent bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 shadow-blue-500/25",
        secondary: "border-transparent bg-gradient-to-r from-slate-500 to-slate-600 text-white hover:from-slate-600 hover:to-slate-700 shadow-slate-500/25",
        destructive: "border-transparent bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 shadow-red-500/25",
        success: "border-transparent bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 shadow-emerald-500/25",
        warning: "border-transparent bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700 shadow-amber-500/25",
        outline: "border-2 border-slate-300 text-slate-700 bg-gradient-to-r from-white to-slate-50 hover:from-slate-50 hover:to-slate-100 hover:border-slate-400",
        glass: "border border-white/20 bg-gradient-to-r from-white/10 to-white/5 text-white backdrop-blur-md hover:from-white/20 hover:to-white/10",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {/* Animated background shimmer */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 -translate-x-full group-hover:translate-x-full transform transition-transform duration-1000 rounded-full" />
      
      {/* Content with sparkle effect */}
      <div className="relative z-10 flex items-center space-x-1">
        <Sparkles className="h-2.5 w-2.5 opacity-70 animate-pulse" />
        <span>{props.children}</span>
      </div>
      
      {/* Pulse ring effect */}
      <div className="absolute inset-0 rounded-full bg-current opacity-0 group-hover:opacity-20 animate-ping" />
      
      {/* Glow effect */}
      {variant !== 'outline' && (
        <div className="absolute inset-0 rounded-full bg-current opacity-0 group-hover:opacity-30 blur-md transition-opacity duration-300" />
      )}
    </div>
  )
}

export { Badge, badgeVariants }
