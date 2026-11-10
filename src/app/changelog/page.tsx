import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import { redirect } from 'next/navigation';
import ChangelogClient from './ChangelogClient';

export const metadata: Metadata = {
  title: "NeamX Changelog — Latest Features & Updates",
  description: "See what's new at NeamX. Latest AI image and thumbnail features, improvements, and product updates.",
  alternates: { canonical: "https://neamx.com/changelog" },
};

export default async function ChangelogPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  return <ChangelogClient />;
}
