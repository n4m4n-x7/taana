import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs font-medium tracking-[0.01em]",
  {
    variants: {
      variant: {
        default: "border-border-stone bg-linen text-charcoal",
        forest: "border-forest/20 bg-forest/10 text-forest",
        brass: "border-brass/30 bg-brass/10 text-[#6F522B]",
        terracotta: "border-terracotta/25 bg-terracotta/10 text-terracotta",
        verified: "border-[#1D5A48]/25 bg-[#E6F1ED] text-[#173F35]",
        warning: "border-[#B47A2C]/35 bg-[#FAF2E3] text-[#7A4E16]",
        white: "border-border-stone bg-white text-charcoal",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
