import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B63A8] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#091F5B] text-white shadow-xs hover:bg-[#112B70] active:scale-[0.98]",
        royal:
          "bg-[#3B63A8] text-white shadow-xs hover:bg-[#2F5290] active:scale-[0.98]",
        destructive:
          "bg-[#9E333E] text-white shadow-xs hover:bg-[#7F2932] active:scale-[0.98]",
        outline:
          "border border-[#BAD6EB] text-[#091F5B] bg-white hover:bg-[#EDF4FB] hover:border-[#3B63A8] active:scale-[0.98]",
        secondary:
          "bg-[#F6F6F6] text-[#091F5B] border border-[#CBE0F1] hover:bg-[#EDF4FB] active:scale-[0.98]",
        ghost:
          "text-[#091F5B] hover:bg-[#EDF4FB]",
        link:
          "text-[#3B63A8] underline-offset-4 hover:underline",
        warning:
          "bg-[#FEF7E6] text-[#854D0E] border border-[#F2D18A] hover:bg-[#FDEFC7] active:scale-[0.98]",
      },
      size: {
        default: "h-11 px-5 py-2",
        sm: "h-9 rounded-xl px-3.5 text-xs",
        lg: "h-12 rounded-xl px-7 text-sm sm:text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
