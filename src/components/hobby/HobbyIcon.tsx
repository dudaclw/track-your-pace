import { cn } from '@/lib/utils';

interface HobbyIconProps {
  icon?: string;
  name: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-lg',
  lg: 'h-12 w-12 text-xl',
};

export function HobbyIcon({ icon, name, color, size = 'md', className }: HobbyIconProps) {
  const displayContent = icon || name.charAt(0).toUpperCase();
  
  return (
    <div 
      className={cn(
        "rounded-xl flex items-center justify-center font-medium",
        sizeClasses[size],
        !icon && "text-foreground/80",
        className
      )}
      style={{ backgroundColor: `${color}20` }}
    >
      {displayContent}
    </div>
  );
}
