import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium tracking-[0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-forest text-ivory hover:bg-forest-hover border border-forest",
        accent: "bg-terracotta text-white hover:bg-terracotta-hover border border-terracotta",
        outline: "border border-ink/35 text-ink bg-transparent hover:border-ink hover:bg-ink/[0.03]",
        subtle: "border border-border-stone bg-transparent text-charcoal hover:border-ink/40 hover:text-ink",
        ghost: "text-charcoal hover:text-ink hover:bg-linen/70",
        link: "text-ink border-b border-ink/40 hover:border-ink hover:text-forest p-0 h-auto rounded-none pb-0.5",
      },
      size: {
        default: "h-11 px-6 rounded-[2px]",
        sm: "h-9 px-4 text-xs rounded-[2px]",
        lg: "h-12 px-7 text-[13px] rounded-[2px]",
        touch: "h-12 px-6 text-[15px] rounded-[2px]",
        icon: "h-10 w-10 rounded-[2px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
