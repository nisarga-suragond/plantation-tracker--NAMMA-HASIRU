import React, { ReactNode, ComponentPropsWithoutRef } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
}

export const Button = ({ className, variant = 'primary', size = 'md', ...props }: ButtonProps) => {
  const variants = {
    primary: 'bg-bento-forest-800 text-white hover:bg-bento-forest-900 shadow-sm',
    secondary: 'bg-bento-forest-200 text-bento-forest-900 hover:bg-bento-forest-300',
    outline: 'border-2 border-bento-forest-800 text-bento-forest-800 hover:bg-bento-forest-200/50',
    ghost: 'text-bento-forest-800 hover:bg-bento-forest-200/50',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-semibold',
    md: 'px-6 py-2.5 text-sm font-bold',
    lg: 'px-8 py-4 text-lg font-extrabold',
  };

  return (
    <button
      className={cn(
        'rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
};

export const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => {
  return (
    <input
      className={cn(
        'w-full px-4 py-3 rounded-xl border border-bento-border bg-white text-bento-forest-900 placeholder:text-bento-text-muted/50 focus:border-bento-forest-800 focus:ring-2 focus:ring-bento-forest-800/10 focus:outline-none transition-all',
        className
      )}
      {...props}
    />
  );
};

export const Card = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn('bg-white rounded-[20px] border border-bento-border p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] flex flex-col', className)}
      {...props}
    >
      {children}
    </div>
  );
};
