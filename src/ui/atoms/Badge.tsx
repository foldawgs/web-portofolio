import { cva, type VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';
import type { ComponentProps } from 'react';

// Adapted from the shadcn/ui Badge registry.
const badgeVariants = cva('badge', {
  variants: { variant: { secondary: 'badge--secondary', outline: 'badge--outline' } },
  defaultVariants: { variant: 'secondary' },
});

type Props = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: Props) {
  return <span data-slot="badge" className={clsx(badgeVariants({ variant }), className)} {...props} />;
}
