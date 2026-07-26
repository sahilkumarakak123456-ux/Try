import { useEffect, useRef } from 'react';
import { Stage, Layer, Image as KonvaImage, Transformer, Rect } from 'react-konva';
import { useCanvasStore } from '../stores/useCanvasStore';
import useImage from 'use-image';

const CanvasElementNode = ({ el, isSelected, onSelect, onChange }: any) => {
  const shapeRef = useRef<any>(null);
  const trRef = useRef<any>(null);
  const [image] = useImage(el.properties?.src || '');

  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      {el.type === 'image' && (
        <KonvaImage
          image={image}
          onClick={onSelect}
          onTap={onSelect}
          ref={shapeRef}
          {...el}
          draggable={!el.locked}
          onDragEnd={(e) => {
            onChange({
              x: e.target.x(),
              y: e.target.y(),
            });
          }}
          onTransformEnd={(_e) => {
            const node = shapeRef.current;
            const scaleX = node.scaleX();
            const scaleY = node.scaleY();
            node.scaleX(1);
            node.scaleY(1);
            onChange({
              x: node.x(),
              y: node.y(),
              width: Math.max(5, node.width() * scaleX),
              height: Math.max(5, node.height() * scaleY),
              rotation: node.rotation()
            });
          }}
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
          onTransformEnd={(_e) => {
            const node = shapeRef.current;
            const scaleX = node.scaleX();
            const scaleY = node.scaleY();
            node.scaleX(1);
            node.scaleY(1);
            onChange({
              x: node.x(),
              y: node.y(),
              width: Math.max(5, node.width() * scaleX),
              height: Math.max(5, node.height() * scaleY),
              rotation: node.rotation()
            });
          }}
        />
      )}
      {isSelected && (
        <Transformer
          ref={trRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 5 || newBox.height < 5) return oldBox;
            return newBox;
          }}
        />
      )}
    </>
  );
};

export const CanvasEditor = ({ scale = 1 }: { scale?: number }) => {
  const { elements, selectedId, selectElement, updateElement, addElement } = useCanvasStore();
  const stageRef = useRef<any>(null);

  const checkDeselect = (e: any) => {
    const clickedOnEmpty = e.target === e.target.getStage() || e.target.name() === 'canvas-bg';
    if (clickedOnEmpty) {
      selectElement(null);
    }
  };

  return (
    <div 
      className="canvas-container w-full h-full bg-gray-200 overflow-auto flex justify-center items-center"
      onDrop={(e) => {
        e.preventDefault();
        stageRef.current?.setPointersPositions(e);
        const src = e.dataTransfer.getData('URL') || e.dataTransfer.getData('text/plain');
        if (src) {
          const pos = stageRef.current?.getPointerPosition();
          addElement({
            id: crypto.randomUUID(),
            type: 'image',
            x: (pos?.x || 0) / scale,
            y: (pos?.y || 0) / scale,
            width: 200,
            height: 200,
            rotation: 0,
            opacity: 1,
            zIndex: elements.length,
            locked: false,
            hidden: false,
            properties: { src }
          });
        }
      }}
      onDragOver={(e) => e.preventDefault()}
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
        <Stage
          width={800}
          height={600}
          onMouseDown={checkDeselect}
          onTouchStart={checkDeselect}
          ref={stageRef}
          className="bg-white"
        >
          <Layer>
            <Rect width={800} height={600} fill="white" name="canvas-bg" />
            {elements.map((el) => (
              <CanvasElementNode
                key={el.id}
                el={el}
                isSelected={el.id === selectedId}
                onSelect={() => selectElement(el.id)}
                onChange={(newAttrs: any) => updateElement(el.id, newAttrs)}
              />
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};
