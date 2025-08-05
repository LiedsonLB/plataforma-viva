// src/components/ui/accordion.tsx
import * as React from "react"
import * as AccordionPrimitive from "@radix-ui/react-accordion"
import { ChevronDown, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

const Accordion = AccordionPrimitive.Root

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn(
      "border border-slate-200/60 rounded-xl mb-4 overflow-hidden bg-gradient-to-br from-white via-slate-50 to-blue-50/30 shadow-lg hover:shadow-xl transition-all duration-300  group backdrop-blur-sm",
      className
    )}
    {...props}
  />
))
AccordionItem.displayName = "AccordionItem"

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "flex flex-1 items-center justify-between py-6 px-6 font-bold text-left transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 group-data-[state=open]:bg-gradient-to-r group-data-[state=open]:from-blue-100 group-data-[state=open]:to-indigo-100 relative overflow-hidden",
        "[&[data-state=open]>svg]:rotate-180",
        className
      )}
      {...props}
    >
      <div className="flex items-center space-x-3">
        <div className="h-2 w-2 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 animate-pulse shadow-lg" />
        <span className="bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent text-lg">
          {children}
        </span>
      </div>

      <div className="relative group/icon">
        <ChevronDown className="h-6 w-6 shrink-0 transition-all duration-500 text-slate-600 group-hover:text-blue-600 group-data-[state=open]:text-indigo-600" />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full opacity-0 group-hover/icon:opacity-20 transition-opacity duration-300 scale-150" />
      </div>

      {/* Sparkle effect */}
      <Sparkles className="absolute top-2 right-12 h-3 w-3 text-blue-400 opacity-0 group-hover:opacity-60 transition-opacity duration-500 animate-pulse" />

      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -translate-x-full group-hover:translate-x-full transform transition-transform duration-1000" />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
))
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className={cn(
      "overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down relative",
      className
    )}
    {...props}
  >
    <div className="relative">
      {/* Gradient divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent mx-6 mb-4" />

      <div className="px-6 pb-6 pt-0 text-slate-700 leading-relaxed relative">
        {/* Content background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50/50 to-blue-50/30 rounded-lg -m-2" />

        {/* Decorative elements */}
        <div className="absolute top-2 left-2 h-1 w-8 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full opacity-60" />

        <div className="relative z-10">
          {children}
        </div>

        {/* Bottom accent */}
        <div className="absolute bottom-0 left-4 right-4 h-px bg-gradient-to-r from-blue-200 via-indigo-300 to-blue-200 opacity-50" />
      </div>
    </div>
  </AccordionPrimitive.Content>
))
AccordionContent.displayName = AccordionPrimitive.Content.displayName

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
