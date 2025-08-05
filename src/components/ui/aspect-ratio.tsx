// src/components/ui/aspect-ratio.tsx
import * as React from "react"
import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio"
import { cn } from "@/lib/utils"

const AspectRatio = React.forwardRef<
  React.ElementRef<typeof AspectRatioPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AspectRatioPrimitive.Root> & {
    className?: string
  }
>(({ className, ...props }, ref) => (
  <div className={cn("relative overflow-hidden rounded-xl group", className)}>
    {/* Gradient border effect */}
    <div className="absolute inset-0 bg-gradient-to-r from-blue-200 via-indigo-200 to-purple-200 opacity-0 group-hover:opacity-60 transition-opacity duration-500 p-[1px] rounded-xl">
      <div className="h-full w-full bg-white rounded-xl" />
    </div>
    
    <AspectRatioPrimitive.Root
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-50 via-white to-blue-50/30 shadow-lg hover:shadow-xl transition-all duration-300 backdrop-blur-sm border border-slate-200/60",
      )}
      {...props}
    >
      {/* Decorative background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-4 right-4 h-16 w-16 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 blur-xl" />
        <div className="absolute bottom-4 left-4 h-12 w-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 blur-lg" />
      </div>
      
      {/* Content area with enhanced styling */}
      <div className="relative h-full w-full flex items-center justify-center">
        {props.children}
      </div>
      
      {/* Shine effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 -translate-x-full group-hover:translate-x-full transform transition-transform duration-1000" />
    </AspectRatioPrimitive.Root>
  </div>
))

AspectRatio.displayName = "AspectRatio"

export { AspectRatio }
