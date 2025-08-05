// src/components/ui/breadcrumb.tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { ChevronRight, MoreHorizontal, Home, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

const Breadcrumb = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<"nav"> & {
    separator?: React.ReactNode
  }
>(({ ...props }, ref) => (
  <nav
    ref={ref}
    aria-label="breadcrumb"
    className="relative"
    {...props}
  >
    {/* Decorative background */}
    <div className="absolute inset-0 bg-gradient-to-r from-slate-50/50 via-white/50 to-blue-50/30 rounded-xl -m-2 opacity-0 hover:opacity-100 transition-opacity duration-300" />
    <div className="relative z-10">
      {props.children}
    </div>
  </nav>
))
Breadcrumb.displayName = "Breadcrumb"

const BreadcrumbList = React.forwardRef<
  HTMLOListElement,
  React.ComponentPropsWithoutRef<"ol">
>(({ className, ...props }, ref) => (
  <ol
    ref={ref}
    className={cn(
      "flex flex-wrap items-center gap-2 break-words text-sm text-slate-600 sm:gap-3 py-2",
      className
    )}
    {...props}
  />
))
BreadcrumbList.displayName = "BreadcrumbList"

const BreadcrumbItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<"li">
>(({ className, ...props }, ref) => (
  <li
    ref={ref}
    className={cn(
      "inline-flex items-center gap-2 transition-all duration-300 hover:scale-105 group",
      className
    )}
    {...props}
  />
))
BreadcrumbItem.displayName = "BreadcrumbItem"

const BreadcrumbLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentPropsWithoutRef<"a"> & {
    asChild?: boolean
  }
>(({ asChild, className, ...props }, ref) => {
  const Comp = asChild ? Slot : "a"

  return (
    <Comp
      ref={ref}
      className={cn(
        "transition-all duration-300 hover:text-blue-600 font-medium px-3 py-1.5 rounded-lg hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 relative overflow-hidden group border border-transparent hover:border-blue-200 shadow-sm hover:shadow-md",
        className
      )}
      {...props}
    >
      <span className="relative z-10 flex items-center space-x-1">
        {props.children}
      </span>
      
      {/* Sparkle effect */}
      <Sparkles className="absolute top-1 right-1 h-2 w-2 text-blue-400 opacity-0 group-hover:opacity-60 transition-opacity duration-300 animate-pulse" />
      
      {/* Shine effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 -translate-x-full group-hover:translate-x-full transform transition-transform duration-700 rounded-lg" />
    </Comp>
  )
})
BreadcrumbLink.displayName = "BreadcrumbLink"

const BreadcrumbPage = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<"span">
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    role="link"
    aria-disabled="true"
    aria-current="page"
    className={cn(
      "font-bold text-slate-900 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg shadow-lg relative overflow-hidden group",
      className
    )}
    {...props}
  >
    <span className="relative z-10 flex items-center space-x-1">
      {props.children}
    </span>
    
    {/* Animated background */}
    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg" />
  </span>
))
BreadcrumbPage.displayName = "BreadcrumbPage"

const BreadcrumbSeparator = ({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) => (
  <li
    role="presentation"
    aria-hidden="true"
    className={cn("[&>svg]:size-4 text-slate-400 group-hover:text-blue-500 transition-colors duration-300", className)}
    {...props}
  >
    {children ?? (
      <div className="p-1 rounded-full hover:bg-blue-100 transition-colors duration-200">
        <ChevronRight className="transform group-hover:translate-x-0.5 transition-transform duration-200" />
      </div>
    )}
  </li>
)
BreadcrumbSeparator.displayName = "BreadcrumbSeparator"

const BreadcrumbEllipsis = ({
  className,
  ...props
}: React.ComponentProps<"span">) => (
  <span
    role="presentation"
    aria-hidden="true"
    className={cn(
      "flex h-9 w-9 items-center justify-center hover:bg-gradient-to-r hover:from-slate-100 hover:to-slate-200 rounded-lg transition-all duration-300 hover:scale-110 border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md group",
      className
    )}
    {...props}
  >
    <MoreHorizontal className="h-4 w-4 text-slate-500 group-hover:text-slate-700 transition-colors duration-200" />
    <span className="sr-only">More</span>
  </span>
)
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis"

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
