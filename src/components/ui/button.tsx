import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-forest text-ivory hover:bg-forest-hover border border-forest",
        accent: "bg-terracotta text-white hover:bg-terracotta-hover border border-terracotta",
        outline: "border border-forest text-forest bg-transparent hover:bg-forest/5",
        subtle: "border border-border-stone bg-white text-charcoal hover:bg-linen",
        ghost: "text-charcoal hover:bg-linen/80",
        link: "text-forest underline underline-offset-4 hover:text-terracotta p-0 h-auto",
      },
      size: {
        default: "h-11 px-5 py-2.5 text-sm rounded-[8px]",
        sm: "h-9 px-3.5 text-xs rounded-[6px]",
        lg: "h-12 px-7 text-sm rounded-[8px]",
        touch: "h-12 px-5 text-base rounded-[8px]",
        icon: "h-10 w-10 rounded-[8px]",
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
