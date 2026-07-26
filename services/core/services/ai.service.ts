import axios from 'axios';
import { prisma } from '@oneclick/database';

export class AiService {
  private readonly AI_URL = 'http://localhost:8000';

  async analyzePhoto(photoId: string, filePath: string) {
    try {
      const response = await axios.post(`${this.AI_URL}/analyze/image`, { filePath });
      const aiData = response.data;
      
      // Update photo and metadata records
      await prisma.$transaction(async (tx) => {
        await tx.photo.update({
          where: { id: photoId },
          data: {
            score: aiData.score,
            perceptualHash: aiData.perceptualHash,
          }
        });
        
        await tx.photoMetadata.update({
          where: { photoId },
          data: {
            blurScore: aiData.blurScore,
            sharpnessScore: aiData.sharpnessScore,
            faceCount: aiData.faceCount,
            smileCount: aiData.smileCount,
            eyesOpenCount: aiData.eyesOpenCount
          }
        });
      });
      
      return aiData;
    } catch (e: any) {
      console.error(`AI analysis failed for ${photoId}:`, e.message);
      return null;
    }
  }

  async flagDuplicates(albumId: string) {
    const photos = await prisma.photo.findMany({
      where: { albumId, status: { not: 'DELETED' } },
      select: { id: true, perceptualHash: true }
    });

    const hashGroups: Record<string, string[]> = {};
    for (const p of photos) {
      if (!p.perceptualHash) continue;
      if (!hashGroups[p.perceptualHash]) {
        hashGroups[p.perceptualHash] = [];
      }
      hashGroups[p.perceptualHash]?.push(p.id);
    }

    const duplicates = [];
    for (const [hash, ids] of Object.entries(hashGroups)) {
      if (ids.length > 1) {
        // First one is original, rest are duplicates
        const dupes = ids.slice(1);
        duplicates.push(...dupes);
      }
    }

    if (duplicates && duplicates.length > 0) {
      await prisma.photo.updateMany({
        where: { id: { in: duplicates } },
        data: { isDuplicate: true }
      });
    }

    return duplicates.length;
  }
}
