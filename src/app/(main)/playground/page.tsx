import { auth } from '@/auth';
import Playground from '@/components/playground';
import { redirect } from 'next/navigation';

export default async function DesignPlayground() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  return (
    <div className="size-full">
      <Playground />
    </div>
  );
}
