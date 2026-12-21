import Link from 'next/link';
import { getLoggedInPlayer } from '@/lib/player';
import { cn } from '@/lib/utils';

interface LoginLinkProps {
  className: string;
  linkClassName: string;
}

export const LoginLink = async ({
  className,
  linkClassName
}: LoginLinkProps) => {
  const player = await getLoggedInPlayer();

  return (
    <div className={className}>
      {player ? (
        <Link href="/me" className={linkClassName}>
          DASHBOARD
        </Link>
      ) : (
        <a href="/auth/login" className={linkClassName}>
          LOGIN
        </a>
      )}
    </div>
  );
};

export const LoginLinkSkeleton = ({
  className,
  linkClassName
}: LoginLinkProps) => (
  <div className={className} aria-hidden>
    <span
      className={cn(
        linkClassName,
        'animate-pulse rounded-sm bg-white/10 text-transparent'
      )}
    >
      LOGIN
    </span>
  </div>
);
