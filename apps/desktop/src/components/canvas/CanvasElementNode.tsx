import React, { useEffect, useRef } from 'react';
import { Image as KonvaImage, Transformer, Rect } from 'react-konva';
import Konva from 'konva';
import useImage from 'use-image';

export const CanvasElementNode = React.memo(({ el, isSelected, onSelect, onChange }: any) => {
  const shapeRef = useRef<any>(null);
  const trRef = useRef<any>(null);
  const [image] = useImage(el.properties?.src || '');

  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  // Apply cache and filters if image adjustments exist
  useEffect(() => {
    if (el.type === 'image' && shapeRef.current && image) {
      const node = shapeRef.current;
      node.cache();
    }
  }, [el.properties?.adjustments, image, el.width, el.height, el.type]);

  const adjustments = el.properties?.adjustments || {};

  const cropAttributes = el.cropWidth && el.cropHeight ? {
    crop: {
      x: el.cropX || 0,
      y: el.cropY || 0,
      width: el.cropWidth,
      height: el.cropHeight
    }
  } : {};

  const onTransformEnd = () => {
    const node = shapeRef.current;
    if (!node) return;
    
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    
    // reset scale so we don't end up compounding visually
    node.scaleX(1);
    node.scaleY(1);
    
    onChange({
      x: node.x(),
      y: node.y(),
      width: Math.max(5, node.width() * scaleX),
      height: Math.max(5, node.height() * scaleY),
      rotation: node.rotation()
    });
  };

  return (
    <>
      {el.type === 'image' && (
        <KonvaImage
          image={image}
          onClick={onSelect}
          onTap={onSelect}
          ref={shapeRef}
          {...el}
          {...cropAttributes}
          scaleX={el.scaleX || 1}
          scaleY={el.scaleY || 1}
          filters={[Konva.Filters.Brighten, Konva.Filters.Contrast, Konva.Filters.Blur]}
          brightness={adjustments.brightness || 0}
          contrast={adjustments.contrast || 0}
          blurRadius={adjustments.blurRadius || 0}
          draggable={!el.locked}
          onDragEnd={(e) => {
            onChange({ x: e.target.x(), y: e.target.y() });
          }}
          onTransformEnd={onTransformEnd}
        />
      )}
      {el.type === 'rect' && (
        <Rect
          onClick={onSelect}
          onTap={onSelect}
          ref={shapeRef}
          {...el}
          fill={el.properties?.fill || '#000'}
          draggable={!el.locked}
          onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
          onTransformEnd={onTransformEnd}
        />
      )}
      {isSelected && (
        <Transformer
          ref={trRef}
          boundBoxFunc={(oldBox, newBox) => {
            // Snapping minimum size threshold
            if (newBox.width < 5 || newBox.height < 5) return oldBox;
            return newBox;
          }}
        />
      )}
    </>
  );
});
