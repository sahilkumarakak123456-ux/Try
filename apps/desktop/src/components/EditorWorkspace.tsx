import { useState } from 'react';
import { useCanvasStore } from '../stores/useCanvasStore';
import { CanvasEditor } from './canvas/CanvasEditor';
import { useKeyPressEvent } from 'react-use';
import { useAutoSave } from '../hooks/useAutoSave';
import { LayerPanel } from './LayerPanel';
import { AssetLibrary } from './AssetLibrary';
import { ImageAdjustmentsPanel } from './ImageAdjustmentsPanel';
import { TemplateRecommendationPanel } from './TemplateRecommendationPanel';
import { ExportDialog } from './ExportDialog';
import { useRef } from 'react';

export const EditorWorkspace = () => {
  const { undo, redo, deleteElement, selectedId } = useCanvasStore();
  const [scale, setScale] = useState(1);
  const stageRef = useRef<any>(null);
  const [pageId] = useState('temp-page-123'); // Usually fetched from router params

  useAutoSave(pageId);

  useKeyPressEvent('z', (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.shiftKey) redo();
      else undo();
    }
  });

  useKeyPressEvent('y', (e) => {
    if (e.ctrlKey || e.metaKey) redo();
  });

  useKeyPressEvent('Delete', () => {
    if (selectedId) deleteElement(selectedId);
  });
  
  useKeyPressEvent('Backspace', () => {
    if (selectedId) deleteElement(selectedId);
  });

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-900 text-white">
      <div className="h-12 border-b border-gray-700 flex items-center px-4 justify-between">
        <div className="font-semibold text-lg">OneClick Canvas</div>
        <div className="flex gap-2">
          <button onClick={undo} className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded text-sm">Undo (Ctrl+Z)</button>
          <button onClick={redo} className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded text-sm">Redo (Ctrl+Y)</button>
          <div className="w-4" />
          <button onClick={() => setScale(s => Math.max(0.1, s - 0.1))} className="px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded">-</button>
          <span className="text-sm my-auto w-12 text-center">{Math.round(scale * 100)}%</span>
          <button onClick={() => setScale(s => Math.min(8, s + 0.1))} className="px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded">+</button>
        </div>
      </div>
      <div className="flex flex-1 overflow-hidden">
        <div className="w-64 flex flex-col border-r border-gray-700 bg-gray-800 overflow-hidden">
          <TemplateRecommendationPanel />
          <AssetLibrary />
        </div>
        <div className="flex-1 relative bg-gray-200">
          <CanvasEditor scale={scale} stageRef={stageRef} />
        </div>
        <div className="w-72 flex flex-col border-l border-gray-700 bg-gray-800">
          <ExportDialog stageRef={stageRef} />
          <LayerPanel />
          <ImageAdjustmentsPanel />
        </div>
      </div>
    </div>
  );
};
