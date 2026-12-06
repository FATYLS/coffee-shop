'use client';
import Link from 'next/link';
import type { ComponentProps, MouseEvent } from 'react';
import { useExperience } from './context';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

/** next/link that plays the liquid page transition before navigating. */
export function TLink({ href, onClick, ...rest }: Props) {
  const { navigate } = useExperience();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target) return;
    e.preventDefault();
    navigate(href);
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
