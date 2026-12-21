import { cn } from '@/lib/utils';
import { getLoggedInPlayer } from '@/lib/player';

const buttonClassName =
  'font-bebas-neue text-[16px] lg:text-[17px] tracking-[0.15em] bg-gold text-[#0D0D0D] px-8 lg:px-10 py-3.5 inline-block no-underline';

export const GetStartedButton = async () => {
  const player = await getLoggedInPlayer();
  const href = player ? '/me' : '/auth/login';

  return (
    <a href={href} className={buttonClassName}>
      GET STARTED
    </a>
  );
};

export const GetStartedButtonSkeleton = () => (
  <span
    aria-hidden
    className={cn(buttonClassName, 'animate-pulse bg-gold/20 text-transparent')}
  >
    GET STARTED
  </span>
);
