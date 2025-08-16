
import { Sparkles } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Logo = ({ size = 'md', className = '' }: LogoProps) => {
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  const iconSizes = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-20 h-20'
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Peacock Icon */}
      <div className={`${iconSizes[size]} relative`}>
        <img src="/image/pavo-logo.png" alt="Pavo Logo" className="rounded-full w-full h-full" />
      </div>

      {/* PAVO Text */}
      <span className={`font-bold ${sizeClasses[size]} text-white`}>
        PAVO
      </span>
    </div>
  );
};

export default Logo;
