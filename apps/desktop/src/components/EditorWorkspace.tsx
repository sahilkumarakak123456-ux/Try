import { useState } from 'react';
import { useCanvasStore } from '../stores/useCanvasStore';
import { CanvasEditor } from './canvas/CanvasEditor';
import { useKeyPressEvent } from 'react-use';
import { useAutoSave } from '../hooks/useAutoSave';
import { TemplateBrowser } from './TemplateBrowser';

export const EditorWorkspace = () => {
  const { undo, redo, deleteElement, selectedId } = useCanvasStore();
  const [scale, setScale] = useState(1);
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
        <div className="w-64 border-r border-gray-700 bg-gray-800 p-4 overflow-auto">
          <h3 className="text-sm font-semibold mb-4 text-gray-400 uppercase tracking-wider">Photo Browser</h3>
          {/* Mock photo for drag test */}
          <div className="grid grid-cols-2 gap-2">
            <img 
              src="https://picsum.photos/200/300" 
              alt="placeholder" 
              className="w-full h-24 object-cover rounded cursor-move"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('URL', (e.target as HTMLImageElement).src);
              }}
            />
             <img 
              src="https://picsum.photos/300/200" 
              alt="placeholder" 
              className="w-full h-24 object-cover rounded cursor-move"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('URL', (e.target as HTMLImageElement).src);
              }}
            />
          </div>
        </div>
        <div className="flex-1 relative bg-gray-200">
          <CanvasEditor scale={scale} />
        </div>
        <div className="w-72 flex flex-col border-l border-gray-700 bg-gray-800">
          <div className="p-4 border-b border-gray-700">
            <h3 className="text-sm font-semibold mb-4 text-gray-400 uppercase tracking-wider">Properties</h3>
            {selectedId ? (
               <div className="text-sm text-gray-300">
                 Element Selected: {selectedId.slice(0, 8)}
               </div>
            ) : (
              <div className="text-sm text-gray-500 italic">No element selected</div>
            )}
          </div>
          <div className="flex-1 overflow-hidden">
            <TemplateBrowser />
          </div>
        </div>
      </div>
    </div>
  );
};
