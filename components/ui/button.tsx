import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** One per view: the main thing to do here. */
        primary: "bg-blue-700 text-white hover:bg-blue-600",
        secondary: "border border-gray-200 bg-white text-gray-900 hover:bg-gray-50",
        ghost: "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
        /** Only for actions that remove or cannot be undone. */
        danger: "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        /** 32px: inside a table row or a card. */
        sm: "h-8 rounded-md px-3 text-xs [&_svg]:size-3.5",
        /** 36px: page headers and dialogs. */
        md: "h-9 rounded-md px-4 text-body [&_svg]:size-4",
        icon: "size-8 rounded-md [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  },
);

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, type = "button", ...props }: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild) return <Slot.Root className={classes} {...props} />;
  return <button type={type} className={classes} {...props} />;
}
