import { clsx } from 'clsx';
import { Film } from 'lucide-react';

interface Props {
  label: string;
  className?: string;
}

export const PosterPlaceholder: React.FC<Props> = ({ label, className }) => (
  <div
    role="img"
    aria-label={label}
    className={clsx(
      'flex items-center justify-center bg-white/10 text-primary-weak',
      className
    )}
  >
    <Film aria-hidden className="size-1/2" />
  </div>
);
