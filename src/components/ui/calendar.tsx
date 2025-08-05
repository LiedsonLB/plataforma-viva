// src/components/ui/calendar.tsx
import * as React from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "relative p-6 bg-gradient-to-br from-slate-50 via-white to-blue-50 rounded-2xl shadow-2xl border border-slate-200/60 backdrop-blur-sm",
        className
      )}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4 relative",
        caption: "flex justify-center pt-2 pb-4 relative items-center group",
        caption_label: "text-lg font-bold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent tracking-wide",
        nav: "space-x-1 flex items-center absolute inset-x-0 top-0",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-9 w-9 bg-gradient-to-br from-white to-slate-50 border-slate-200 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300"
        ),
        nav_button_previous: "absolute left-1 hover:animate-pulse",
        nav_button_next: "absolute right-1 hover:animate-pulse",
        table: "w-full border-collapse space-y-1 mt-2",
        head_row: "flex mb-2",
        head_cell: "text-slate-600 rounded-lg w-10 h-10 font-bold text-sm flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 shadow-sm",
        row: "flex w-full mt-2 space-x-1",
        cell: "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-gradient-to-br [&:has([aria-selected])]:from-blue-100 [&:has([aria-selected])]:to-indigo-100 [&:has([aria-selected])]:rounded-xl [&:has([aria-selected])]:shadow-lg",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-10 w-10 p-0 font-semibold aria-selected:opacity-100 rounded-xl transition-all duration-300 hover:scale-110 hover:shadow-lg relative overflow-hidden group"
        ),
        day_selected: "bg-gradient-to-br from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 focus:from-blue-600 focus:to-indigo-700 shadow-xl border-2 border-blue-200",
        day_today: "bg-gradient-to-br from-amber-400 to-orange-500 text-white font-bold shadow-lg ring-2 ring-amber-300 ring-offset-2",
        day_outside: "text-slate-400 opacity-50 hover:text-slate-600 hover:opacity-75",
        day_disabled: "text-slate-300 opacity-30 cursor-not-allowed hover:scale-100",
        day_range_middle: "aria-selected:bg-gradient-to-r aria-selected:from-blue-100 aria-selected:to-indigo-100 aria-selected:text-slate-900 rounded-none",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ...props }) => (
          <div className="relative group">
            <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5" {...props} />
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
          </div>
        ),
        IconRight: ({ ...props }) => (
          <div className="relative group">
            <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" {...props} />
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
          </div>
        ),
      }}
      {...props}
    />
  );
}

Calendar.displayName = "Calendar";

export { Calendar };
