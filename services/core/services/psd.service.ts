import 'ag-psd/initialize-canvas';
import { readPsd } from 'ag-psd';
import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { TemplateRepository } from '../repositories/template.repository';
import crypto from 'crypto';
import { createCanvas } from 'canvas';

const templateRepo = new TemplateRepository();

export class PsdService {
  async importTemplate(filePath: string, name: string) {
    const buffer = await fs.readFile(filePath);
    
    // Parse PSD
    const psd = readPsd(buffer, { skipLayerImageData: false, skipCompositeImageData: false });
    
    // Generate Preview
    const previewName = `template-preview-${uuidv4()}.png`;
    const previewPath = path.join(__dirname, '../../../../thumbnails', previewName);
    await fs.mkdir(path.dirname(previewPath), { recursive: true });
    
    if (psd.canvas) {
      const outBuffer = (psd.canvas as any).toBuffer('image/png');
      await fs.writeFile(previewPath, outBuffer);
    }
    
    const extractLayers = async (layers: any[], pageId: string, parentId?: string): Promise<any[]> => {
      let dbLayers: any[] = [];
      // Loop backward to maintain Z-Index (PSD is top-down usually, but array index 0 is bottom in ag-psd sometimes. Usually length-1 is top.)
      for (let i = 0; i < layers.length; i++) {
        const layer = layers[i];
        const layerId = uuidv4();
        
        // Detect Type
        let type = 'image';
        if (layer.text) type = 'text';
        if (layer.children) type = 'group';
        
        const isPlaceholder = layer.name.toLowerCase().includes('placeholder');
        
        let properties = {};
        if (type === 'text') {
          properties = { text: layer.text.text, font: layer.text.font, size: layer.text.style?.FontSize };
        }
        
        dbLayers.push({
          id: layerId,
          name: layer.name || 'Unnamed',
          type,
          x: layer.left || 0,
          y: layer.top || 0,
          width: (layer.right || 0) - (layer.left || 0),
          height: (layer.bottom || 0) - (layer.top || 0),
          opacity: layer.opacity || 1,
          hidden: layer.hidden || false,
          isPlaceholder,
          properties: JSON.stringify(properties),
          parentId,
          zIndex: i
        });
        
        if (layer.children) {
          const children = await extractLayers(layer.children, pageId, layerId);
          dbLayers = dbLayers.concat(children);
        }
      }
      return dbLayers;
    };
    
    const dbLayersData = await extractLayers(psd.children || [], 'temp_page_id');
    
    const template = await templateRepo.createTemplate({
      name: name || path.basename(filePath, '.psd'),
      previewUrl: `/thumbnails/${previewName}`,
      metadata: JSON.stringify({ width: psd.width, height: psd.height }),
      pages: {
        create: {
          pageNumber: 1,
          width: psd.width,
          height: psd.height,
          layers: {
            create: dbLayersData.map(l => ({
              id: l.id,
              name: l.name,
              type: l.type,
              x: l.x,
              y: l.y,
              width: l.width,
              height: l.height,
              opacity: l.opacity,
              hidden: l.hidden,
              isPlaceholder: l.isPlaceholder,
              properties: l.properties,
              parentId: l.parentId,
              zIndex: l.zIndex
            }))
          }
        }
      }
    });

    return template;
  }
}
