import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { PreviewView } from '@/components/previewView';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export default async function IFramePreviewPage(props: {
  params: { designId: string };
}) {
  const { designId } = props.params;

  const session = await auth();

  if (!session || !session.user) {
    return notFound();
  }

  const roastedDesign = await prisma.roastedDesigns.findUnique({
    where: {
      id: designId,
    },
  });

  if (!roastedDesign) {
    return notFound();
  }

  return <PreviewView roastedDesign={roastedDesign} />;
}

// import { auth } from '@/auth';
// import { prisma } from '@/lib/prisma';
// import { notFound } from 'next/navigation';
// import {
//   Background,
//   BackgroundVariant,
//   Controls,
//   ReactFlow,
// } from '@xyflow/react';


// export const dynamic = 'force-dynamic';
// export const fetchCache = 'force-no-store';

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


//   console.log('roastedDesign',roastedDesign)

//   if (!roastedDesign) {
//     return notFound();
//   }

//   const content = `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="utf-8">
//         <meta name="viewport" content="width=device-width, initial-scale=1.0">
//         <script src="https://cdn.tailwindcss.com"></script>
//         <style>
//           body { margin: 0; padding: 0; }
//         </style>
//       </head>
//       <body>
//         ${roastedDesign?.improvedHtml}
//       </body>
//     </html>
//   `;

//     return (
//     <div className="w-full h-screen" style={{ width: '100vw', height: '100vh' }}>
//       <iframe
//         srcDoc={content}
//         className="w-full h-full border-0"
//         sandbox="allow-scripts"
//         // key={design.id}
//       />
//     </div>
//   );

// }
