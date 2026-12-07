'use client';

import { RoastedDesigns } from '@prisma/client';
import { ErrorBoundary } from 'react-error-boundary';
import { ReactJsxParserRenderer } from '@/components/previewRenderer/reactJsxParserRenderer';
import { HtmlRawRenderer } from '@/components/previewRenderer/htmlRawRenderer';

export function MainDesignNodeDynamic({
  data,
}: {
  data: { roastedDesign: RoastedDesigns };
}) {
  const { roastedDesign } = data;

  // Do not execute AI-generated JavaScript in the application window.
  // Use the JSX parser preview and fall back to sanitized HTML instead.
  return (
    <ErrorBoundary fallback={<HtmlRawRenderer roastedDesign={roastedDesign} />}>
      <ReactJsxParserRenderer roastedDesign={roastedDesign} />
    </ErrorBoundary>
  );
}
