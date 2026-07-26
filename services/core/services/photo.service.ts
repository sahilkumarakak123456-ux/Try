import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';
import ExifReader from 'exifreader';
import { PhotoRepository } from '../repositories/photo.repository';
import { v4 as uuidv4 } from 'uuid';

const photoRepo = new PhotoRepository();

export class PhotoService {
  async importPhoto(filePath: string, albumId: string) {
    // Generate file hash for deduplication
    const fileBuffer = await fs.readFile(filePath);
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    const existing = await photoRepo.findByHash(hash, albumId);
    if (existing) {
      return { status: 'duplicate', photo: existing };
    }

    const filename = path.basename(filePath);
    
    // Generate Thumbnail
    const thumbnailName = `${uuidv4()}-thumb.webp`;
    const thumbnailPath = path.join(__dirname, '../../../../thumbnails', thumbnailName);
    
    // Ensure dir exists
    await fs.mkdir(path.dirname(thumbnailPath), { recursive: true });
    
    const sharpInstance = sharp(fileBuffer);
    const metadata = await sharpInstance.metadata();
    
    await sharpInstance
      .resize(256, 256, { fit: 'inside' })
      .webp()
      .toFile(thumbnailPath);

    // Extract EXIF
    const tags = ExifReader.load(fileBuffer);

    const camera = tags['Make']?.description + ' ' + tags['Model']?.description || null;
    const lens = tags['LensModel']?.description || null;
    const orientation = tags['Orientation']?.value as number || 1;

    // Create DB entry
    const photo = await photoRepo.create({
      url: filePath,
      thumbnailUrl: `/thumbnails/${thumbnailName}`,
      filename,
      hash,
      album: { connect: { id: albumId } },
      metadata: {
        create: {
          width: metadata.width || 0,
          height: metadata.height || 0,
          format: metadata.format || 'unknown',
          size: metadata.size || 0,
          camera: camera !== 'null null' ? camera : null,
          lens,
          orientation,
          createdDate: tags['DateTimeOriginal']?.description ? new Date(tags['DateTimeOriginal'].description) : new Date()
        }
      }
    });

    return { status: 'success', photo };
  }
}
