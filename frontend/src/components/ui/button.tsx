import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Square-cornered institutional buttons. No pills, no gradients, no shadows.
 */
export const buttonVariants = cva(
  "arrow-nudge inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xs font-medium transition-colors duration-200 ease-[var(--ease-gg)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-white hover:bg-primary-deep",
        accent: "bg-accent text-ink hover:bg-accent-deep",
        ink: "bg-ink text-white hover:bg-ink-soft",
        outline: "border border-ink/80 text-ink hover:bg-ink hover:text-white",
        "outline-light": "border border-white/70 text-white hover:bg-white hover:text-ink",
        ghost: "text-ink hover:bg-paper",
      },
      size: {
        sm: "h-9 px-3.5 text-[13px] md:text-[14px]",
        md: "h-10 px-4 text-[13.5px] md:h-11 md:px-5 md:text-[15px]",
        lg: "h-11 px-5 text-[14px] md:h-12 md:px-6 md:text-[15.5px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  arrow?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, arrow, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props}>
        {asChild ? children : (
          <>
            {children}
            {arrow && <span aria-hidden className="arrow">→</span>}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";
