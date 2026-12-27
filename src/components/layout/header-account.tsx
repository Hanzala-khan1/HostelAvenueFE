'use client';

import { ClipboardList, LayoutDashboard, LogOut, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Dropdown, dropdownItemClass } from '@/components/ui/dropdown';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { useLogout } from '@/hooks/use-auth';
import { useMe } from '@/hooks/use-me';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { formatPhone } from '@/lib/utils/format';
import { dashboardUrl } from '@/lib/utils/links';

export function HeaderAccount() {
  const t = useTranslations('nav');
  const { me, isPending } = useMe();
  const logout = useLogout();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  if (isPending) return <Skeleton className="h-10 w-24 rounded-full" />;

  if (!me) {
    const next = pathname === '/' || pathname.startsWith('/login') ? undefined : pathname;
    return (
      <div className="flex items-center gap-1">
        <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
          <Link href={{ pathname: '/login', query: next ? { next } : {} }}>{t('login')}</Link>
        </Button>
        <Button asChild size="sm">
          <Link href={{ pathname: '/signup', query: next ? { next } : {} }}>{t('signup')}</Link>
        </Button>
      </div>
    );
  }

  const initials = me.user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <Dropdown
      label={t('accountMenu')}
      trigger={
        <span className="bg-primary text-small text-on-primary grid size-9 place-items-center rounded-full font-semibold">
          {initials}
        </span>
      }
    >
      <div className="border-border border-b px-3 pt-1.5 pb-2.5">
        <p className="text-small truncate font-semibold">{me.user.name}</p>
        <p className="text-muted ltr-nums truncate text-xs">{formatPhone(me.user.phone)}</p>
      </div>
      <div className="pt-1.5">
        {me.user.role === 'STUDENT' ? (
          <>
            <Link role="menuitem" href="/account" className={dropdownItemClass}>
              <UserRound aria-hidden className="text-muted size-4" />
              {t('account')}
            </Link>
            <Link role="menuitem" href="/account/seat-requests" className={dropdownItemClass}>
              <ClipboardList aria-hidden className="text-muted size-4" />
              {t('seatRequests')}
            </Link>
          </>
        ) : (
          <a role="menuitem" href={dashboardUrl()} className={dropdownItemClass}>
            <LayoutDashboard aria-hidden className="text-muted size-4" />
            {t('dashboard')}
          </a>
        )}
        <button
          role="menuitem"
          type="button"
          className={dropdownItemClass}
          onClick={() =>
            logout.mutate(undefined, {
              onSettled: () => {
                toast(t('loggedOut'));
                router.replace('/');
              },
            })
          }
        >
          <LogOut aria-hidden className="text-muted size-4" />
          {t('logout')}
        </button>
      </div>
    </Dropdown>
  );
}
