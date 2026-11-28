import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#3B63A8] focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-[#BAD6EB] bg-[#EDF4FB] text-[#091F5B]",
        secondary: "border-[#CBE0F1] bg-[#F6F6F6] text-[#475569]",
        destructive: "border-[#E9B3B8] bg-[#FBF0F1] text-[#9E333E]",
        outline: "text-[#091F5B] border-[#BAD6EB] bg-white",
        pending: "border-[#F2D18A] bg-[#FEF7E6] text-[#854D0E]",
        approved: "border-[#BAD6EB] bg-[#EDF4FB] text-[#3B63A8]",
        rejected: "border-[#E9B3B8] bg-[#FBF0F1] text-[#9E333E]",
        done: "border-[#6F96D1]/60 bg-[#BAD6EB]/55 text-[#091F5B]",
        cancelled: "border-[#CBE0F1] bg-[#F6F6F6] text-[#475569]",
        critical: "border-[#E9B3B8] bg-[#FBF0F1] text-[#9E333E]",
        moderate: "border-[#F2D18A] bg-[#FEF7E6] text-[#854D0E]",
        routine: "border-[#BAD6EB] bg-[#EDF4FB] text-[#091F5B]",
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
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
