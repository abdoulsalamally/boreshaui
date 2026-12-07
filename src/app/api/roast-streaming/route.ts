import {
  compressImage,
  getImageBase64,
  MAX_IMAGE_UPLOAD_SIZE,
} from '@/lib/image';
import {
  createManagedRoastedDesignStream,
  getDesignImprovementsStreaming,
  getNewDesignStreaming,
} from '@/lib/roast';
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import {
  preprocessUiHtml,
  preprocessUiHtmlInternal,
} from '@/lib/preprocessing/uiHtml';
import { AsyncStream } from '@/lib/asyncStream';
import { StreamableRoastedDesign } from '@/types/roastedDesign';
import { isValidAndNotEmptyString } from '@/lib/string';
import { isValidAndNotEmptyArray } from '@/lib/array';
import { RoastedDesigns } from '@prisma/client';
import { getStreamingHeaders } from '@/lib/headers';
import { preprocessUiReact } from '@/lib/preprocessing/uiReact';
import imageService from '@/services/imageService';

const MAX_DESIGN_NAME_LENGTH = 100;

async function processRoastedDesign(params: {
  name: string | null;
  image?: File;
  userId: string;
  existingDesign?: RoastedDesigns;
  id?: string;
}) {
  const { name, image, userId, existingDesign, id } = params;

  if (image && image.size > MAX_IMAGE_UPLOAD_SIZE) {
    throw new Error('Image size exceeds 5MB');
  }

  const imageFile =
    image ??
    (await imageService.getImageFileFromUrl(
      existingDesign?.originalImageUrl ?? '',
    ));
  const isNewImage = image !== undefined;

  if (!imageFile) {
    throw new Error('Error retrieving image, please try again!');
  }

  const compressedImage = await compressImage(imageFile);
  const base64Image = await getImageBase64(compressedImage);
  const asyncStream = new AsyncStream<StreamableRoastedDesign>();
  const designName = name?.toString() || existingDesign?.name || '';

  getDesignImprovementsStreaming(designName, base64Image, asyncStream);
  getNewDesignStreaming(designName, base64Image, asyncStream);

  const handleComplete = async (
    streamableRoastedDesign: StreamableRoastedDesign,
  ): Promise<RoastedDesigns> => {
    if (
      !streamableRoastedDesign ||
      !isValidAndNotEmptyString(streamableRoastedDesign?.internalImprovedHtml) ||
      !isValidAndNotEmptyString(streamableRoastedDesign?.improvedHtml) ||
      !isValidAndNotEmptyString(streamableRoastedDesign?.improvements) ||
      !isValidAndNotEmptyString(streamableRoastedDesign?.whatsWrong) ||
      !isValidAndNotEmptyString(streamableRoastedDesign?.improvedReact) ||
      !isValidAndNotEmptyArray(streamableRoastedDesign?.dataElements)
    ) {
      throw new Error('RoastedDesign is not valid');
    }

    let originalImageUrl: string | null = null;

    if (isNewImage && existingDesign?.originalImageUrl) {
      const isImgSameAsPreviousImg = await imageService.isSameImage(
        existingDesign.originalImageUrl,
        compressedImage,
      );

      if (isImgSameAsPreviousImg) {
        originalImageUrl = existingDesign.originalImageUrl;
      } else {
        originalImageUrl = await imageService.uploadImage(userId, compressedImage);
        await imageService.deleteImage(existingDesign.originalImageUrl);
      }
    } else if (!isNewImage && existingDesign?.originalImageUrl) {
      originalImageUrl = existingDesign.originalImageUrl;
    } else {
      originalImageUrl = await imageService.uploadImage(userId, compressedImage);
    }

    if (!originalImageUrl) {
      throw new Error('Error upload image, please try again!');
    }

    const data = {
      name: name?.toString() || existingDesign?.name || '',
      originalImageUrl,
      improvedHtml: preprocessUiHtml(streamableRoastedDesign.improvedHtml!),
      internalImprovedHtml: preprocessUiHtmlInternal(
        streamableRoastedDesign.internalImprovedHtml!,
      ),
      improvedReact: preprocessUiReact(streamableRoastedDesign.improvedReact!),
      internalImprovedReact: streamableRoastedDesign.improvedReact!,
      improvements: streamableRoastedDesign.improvements!,
      whatsWrong: streamableRoastedDesign.whatsWrong!,
      uiHighlights: JSON.stringify({
        improvements: streamableRoastedDesign.dataElements?.map((element) => ({
          improvement: element?.improvement,
          element: element?.element,
        })),
      }),
    };

    if (id) {
      // Keep the original owner. Ownership is checked before starting the stream.
      return prisma.roastedDesigns.update({
        where: { id, userId },
        data,
      });
    }

    return prisma.roastedDesigns.create({
      data: { ...data, userId },
    });
  };

  const handleError = (error: Error) => {
    console.error('Error Roast Streaming:', error);
  };

  return createManagedRoastedDesignStream(asyncStream, {
    onComplete: handleComplete,
    onError: handleError,
  });
}

export const POST = auth(async (request) => {
  const { auth } = request;

  if (!auth?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const name = formData.get('name');
    const image = formData.get('image');

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name.trim().length > MAX_DESIGN_NAME_LENGTH ||
      !(image instanceof File)
    ) {
      return NextResponse.json(
        { error: 'A valid name (maximum 100 characters) and image are required' },
        { status: 400 },
      );
    }

    if (image.size > MAX_IMAGE_UPLOAD_SIZE) {
      return NextResponse.json({ error: 'Image size exceeds 5MB' }, { status: 400 });
    }

    const roastedDesignStream = await processRoastedDesign({
      name: name.trim(),
      image,
      userId: auth.user.id,
    });

    return new Response(roastedDesignStream, {
      headers: getStreamingHeaders(),
    });
  } catch (error) {
    console.error('Processing error:', error);
    return NextResponse.json(
      { error: 'Failed to process upload. Please check that the file is a supported image.' },
      { status: 400 },
    );
  }
});

export const PUT = auth(async (request) => {
  const { auth } = request;

  if (!auth?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const name = formData.get('name');
    const image = formData.get('image');
    const id = formData.get('id');

    if (typeof id !== 'string' || !id.trim()) {
      return NextResponse.json({ error: 'Valid id is required' }, { status: 400 });
    }

    if (
      name !== null &&
      (typeof name !== 'string' || name.trim().length > MAX_DESIGN_NAME_LENGTH)
    ) {
      return NextResponse.json(
        { error: 'Design name must be 100 characters or fewer' },
        { status: 400 },
      );
    }

    if (image !== null && !(image instanceof File)) {
      return NextResponse.json({ error: 'Invalid image file' }, { status: 400 });
    }

    if (image instanceof File && image.size > MAX_IMAGE_UPLOAD_SIZE) {
      return NextResponse.json({ error: 'Image size exceeds 5MB' }, { status: 400 });
    }

    const existingDesign = await prisma.roastedDesigns.findFirst({
      where: { id: id.trim(), userId: auth.user.id },
    });

    if (!existingDesign) {
      // Do not reveal whether another user's design ID exists.
      return NextResponse.json({ error: 'Design not found' }, { status: 404 });
    }

    const roastedDesignStream = await processRoastedDesign({
      name: typeof name === 'string' && name.trim() ? name.trim() : null,
      image: image instanceof File ? image : undefined,
      userId: auth.user.id,
      existingDesign,
      id: existingDesign.id,
    });

    return new Response(roastedDesignStream, {
      headers: getStreamingHeaders(),
    });
  } catch (error) {
    console.error('Processing error:', error);
    return NextResponse.json(
      { error: 'Failed to update design. Please check that the file is a supported image.' },
      { status: 400 },
    );
  }
});
