// import { auth } from '@/auth';
// import { prisma } from '@/lib/prisma';
// import { notFound } from 'next/navigation';
// import { PreviewView } from '@/components/previewView';

// export default async function IFramePreviewPage(props: {
//   params: { designId: string };
// }) {
//   const { designId } = props.params;

//   const session = await auth();

//   if (!session || !session.user) {
//     return notFound();
//   }

//   const roastedDesign = await prisma.roastedDesigns.findUnique({
//     where: {
//       id: designId,
//     },
//   });

//   if (!roastedDesign) {
//     return notFound();
//   }

//   return <PreviewView roastedDesign={roastedDesign} />;
// }

// app/preview/[designId]/page.tsx
'use client';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { PreviewView } from '@/components/previewView';
import '@/app/globals.css'; // ✅ Explicitly import your global CSS
// Add more CSS imports if needed, e.g. Tailwind base, custom themes
import Head from 'next/head';

export default async function IFramePreviewPage(props: {
  params: { designId: string };
}) {
  const { designId } = props.params;

  const session = await auth();
  if (!session || !session.user) return notFound();

  const roastedDesign = await prisma.roastedDesigns.findUnique({
    where: { id: designId },
  });

  if (!roastedDesign) return notFound();

  return (
    <>
      <Head>
        <link rel="stylesheet" href="/_next/static/css/app/globals.css" />
      </Head>
      <PreviewView roastedDesign={roastedDesign} />
    </>
  );
}
