import * as React from "react"
import { cn } from "@/lib/utils"

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-xl border border-[#BAD6EB] bg-[#F6F6F6] px-3.5 py-2 text-sm text-[#091F5B] ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#475569]/70 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B63A8] focus-visible:ring-offset-1 focus-visible:border-[#3B63A8] disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
