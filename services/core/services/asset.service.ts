import { AssetRepository } from '../repositories/asset.repository';
import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';

const assetRepo = new AssetRepository();

export class AssetService {
  async importAsset(filePath: string, type: string) {
    const filename = path.basename(filePath);
    
    // For images, generate thumbnail
    let previewUrl = null;
    if (type !== 'font') { // Simplified check, fonts don't get image thumbs here normally
      try {
        const fileBuffer = await fs.readFile(filePath);
        const thumbnailName = `${uuidv4()}-asset-thumb.webp`;
        const thumbnailPath = path.join(__dirname, '../../../../thumbnails', thumbnailName);
        await fs.mkdir(path.dirname(thumbnailPath), { recursive: true });
        
        await sharp(fileBuffer)
          .resize(128, 128, { fit: 'inside' })
          .webp()
          .toFile(thumbnailPath);
          
        previewUrl = `/thumbnails/${thumbnailName}`;
      } catch (err) {
        console.warn('Failed to generate thumbnail for asset', err);
      }
    }

    return assetRepo.create({
      name: filename,
      url: filePath,
      previewUrl,
      type
    });
  }
}
