// src/components/ui/alert.tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { AlertCircle, CheckCircle, Info, Sparkles } from "lucide-react"

const alertVariants = cva(
  "relative w-full rounded-2xl border p-6 transition-all duration-300  hover:shadow-xl group overflow-hidden backdrop-blur-sm",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-br from-slate-50 via-white to-blue-50/30 text-slate-800 border-slate-200/60 shadow-lg hover:from-slate-100 hover:to-blue-100/40",
        destructive: "bg-gradient-to-br from-red-50 via-rose-50 to-pink-50 text-red-800 border-red-200/60 shadow-lg shadow-red-100/50 hover:from-red-100 hover:to-pink-100",
        success: "bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 text-emerald-800 border-emerald-200/60 shadow-lg shadow-emerald-100/50 hover:from-emerald-100 hover:to-teal-100",
        warning: "bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 text-amber-800 border-amber-200/60 shadow-lg shadow-amber-100/50 hover:from-amber-100 hover:to-orange-100",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  >
    {/* Animated background pattern */}
    <div className="absolute inset-0 opacity-10">
      <div className="absolute top-4 right-4 h-16 w-16 rounded-full bg-gradient-to-br from-current to-transparent animate-pulse" />
      <div className="absolute bottom-4 left-4 h-12 w-12 rounded-full bg-gradient-to-tl from-current to-transparent animate-pulse delay-1000" />
    </div>

    {/* Sparkle effects */}
    <Sparkles className="absolute top-3 right-3 h-4 w-4 text-current opacity-30 animate-pulse" />
    <Sparkles className="absolute bottom-3 left-3 h-3 w-3 text-current opacity-20 animate-pulse delay-500" />

    {/* Content with icon spacing */}
    <div className="relative z-10 [&>svg~*]:pl-8 [&>svg+div]:translate-y-[-2px] [&>svg]:absolute [&>svg]:left-0 [&>svg]:top-1 [&>svg]:text-current [&>svg]:drop-shadow-sm">
      {props.children}
    </div>

    {/* Hover effect overlay */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 -translate-x-full group-hover:translate-x-full transform transition-transform duration-1000" />
  </div>
))
Alert.displayName = "Alert"

const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn(
      "mb-2 font-bold text-lg tracking-tight bg-gradient-to-r from-current to-current/80 bg-clip-text flex items-center space-x-2",
      className
    )}
    {...props}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
    <span>{props.children}</span>
  </h5>
))
AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-sm leading-relaxed text-current/90 relative",
      className
    )}
    {...props}
  >
    {/* Decorative line */}
    <div className="absolute -left-4 top-2 h-4 w-0.5 bg-gradient-to-b from-current/40 to-transparent rounded-full" />
    {props.children}
  </div>
))
AlertDescription.displayName = "AlertDescription"

export { Alert, AlertTitle, AlertDescription }
