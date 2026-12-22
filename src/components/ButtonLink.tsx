import { Link } from "react-router";
import type { LinkProps } from "react-router";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

/** A link that looks like a Button. `cn` is needed because `buttonVariants` alone leaves conflicting classes in. */
export function ButtonLink({ variant, size, className, ...props }: LinkProps & VariantProps<typeof buttonVariants>) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
