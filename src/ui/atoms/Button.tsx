import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';
import type { ComponentProps } from 'react';

// Adapted from the shadcn/ui Radix Button registry. Styles use the project's CSS tokens.
const buttonVariants = cva('button', {
  variants: {
    variant: {
      default: 'button--default',
      outline: 'button--outline',
      ghost: 'button--ghost',
    },
    size: {
      default: 'button--default-size',
      icon: 'button--icon',
    },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

type Props = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant = 'default', size = 'default', asChild, type = 'button', ...props }: Props) {
  const Component = asChild ? Slot : 'button';
  return <Component
    data-slot="button"
    data-variant={variant}
    data-size={size}
    type={asChild ? undefined : type}
    className={clsx(buttonVariants({ variant, size }), className)}
    {...props}
  />;
}
