import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline';
    fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    className,
    variant = 'primary',
    fullWidth = false,
    ...props
}) => {
    const baseStyles = 'px-6 py-3 rounded-lg font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
        primary: 'bg-primary text-black hover:bg-yellow-500 shadow-md',
        secondary: 'bg-black text-white hover:bg-gray-800 shadow-md',
        outline: 'border-2 border-black text-black hover:bg-gray-50'
    };

    return (
        <motion.button
            whileTap={{ scale: 0.98 }}
            className={twMerge(
                clsx(
                    baseStyles,
                    variants[variant],
                    fullWidth && 'w-full',
                    className
                )
            )}
            {...props}
        >
            {children}
        </motion.button>
    );
};
