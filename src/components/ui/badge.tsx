import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.04em] uppercase",
  {
    variants: {
      variant: {
        default: "text-subdued",
        forest: "text-forest",
        brass: "text-brass",
        terracotta: "text-terracotta",
        verified: "text-forest",
        warning: "text-[#7A4E16]",
        white: "text-charcoal",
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
