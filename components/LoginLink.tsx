import Link from 'next/link';
import { getPlayerByAuth0Id } from '@/services/prisma/players';
import { auth0 } from '@/lib/auth0';
import { cn } from '@/lib/utils';

interface LoginLinkProps {
  className: string;
  linkClassName: string;
}

export const LoginLink = async ({
  className,
  linkClassName
}: LoginLinkProps) => {
  const session = await auth0.getSession();
  const auth0id = (session?.user?.sub as string) || null;

  const player = auth0id ? await getPlayerByAuth0Id(auth0id) : null;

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

export const LoginLinkPlaceholder = ({
  className,
  linkClassName
}: LoginLinkProps) => (
  <div className={className} aria-hidden>
    <span className={cn(linkClassName, 'invisible')}>LOGIN</span>
  </div>
);
