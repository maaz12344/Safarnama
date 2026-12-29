import { redirect } from 'next/navigation';
import { getPublicEnv } from '@/lib/env';

export default function RootRedirectPage() {
  const env = getPublicEnv();
  redirect(`/${env.NEXT_PUBLIC_DEFAULT_LOCALE}`);
}
