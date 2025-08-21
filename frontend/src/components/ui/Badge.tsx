import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'default', 
  className 
}) => {
  const variants = {
    default: 'badge bg-gray-100 text-gray-800',
    scheduled: 'badge-scheduled',
    'in-progress': 'badge-in-progress',
    completed: 'badge-completed',
    cancelled: 'badge-cancelled',
  };

  return (
    <span className={cn(variants[variant], className)}>
      {children}
    </span>
  );
};

export default Badge;