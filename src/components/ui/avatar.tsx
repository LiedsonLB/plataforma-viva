// src/components/ui/avatar.tsx
import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"
import { cn } from "@/lib/utils"
import { User, Sparkles } from "lucide-react"

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <div className="relative group">
    <AvatarPrimitive.Root
      ref={ref}
      className={cn(
        "relative flex h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-slate-200 bg-gradient-to-br from-slate-100 via-white to-blue-50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 hover:border-blue-300 group-hover:rotate-2",
        className
      )}
      {...props}
    >
      {/* Animated ring effect */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-spin-slow p-[2px]">
        <div className="h-full w-full rounded-full bg-white" />
      </div>
      
      {props.children}
      
      {/* Sparkle effect */}
      <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-blue-400 opacity-0 group-hover:opacity-100 transition-all duration-300 animate-pulse" />
    </AvatarPrimitive.Root>
    
    {/* Status indicator with pulse */}
    <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 border-2 border-white shadow-lg">
      <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
      <div className="relative h-full w-full rounded-full bg-gradient-to-br from-emerald-400 to-green-500" />
    </div>
  </div>
))
Avatar.displayName = AvatarPrimitive.Root.displayName

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn(
      "relative z-10 aspect-square h-full w-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:brightness-110",
      className
    )}
    {...props}
  />
))
AvatarImage.displayName = AvatarPrimitive.Image.displayName

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      "relative z-10 flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-slate-200 via-slate-100 to-blue-100 font-bold text-slate-600 transition-all duration-300 group-hover:from-blue-100 group-hover:to-indigo-100 group-hover:text-blue-700",
      className
    )}
    {...props}
  >
    {props.children || <User className="h-5 w-5" />}
    
    {/* Animated background pattern */}
    <div className="absolute inset-0 opacity-20">
      <div className="absolute top-1 right-1 h-3 w-3 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 animate-pulse" />
      <div className="absolute bottom-1 left-1 h-2 w-2 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 animate-pulse delay-500" />
    </div>
  </AvatarPrimitive.Fallback>
))
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName

export { Avatar, AvatarImage, AvatarFallback }
