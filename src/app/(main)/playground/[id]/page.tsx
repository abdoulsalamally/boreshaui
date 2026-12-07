import { auth } from '@/auth';
import Playground from '@/components/playground';
import { prisma } from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';

export default async function SingleDesignPlayground({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  const roastedDesign = await prisma.roastedDesigns.findFirst({
    where: {
      id: params.id,
      userId: session.user.id,
    },
  });

  if (!roastedDesign) {
    return notFound();
  }

  return <Playground initialRoastedDesign={roastedDesign} />;
}
