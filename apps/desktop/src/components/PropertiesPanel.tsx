import { useCanvasStore } from '../stores/useCanvasStore';

export const PropertiesPanel = () => {
  const { elements, selectedId, updateElement } = useCanvasStore();
  const selectedEl = elements.find(e => e.id === selectedId);

  if (!selectedEl) {
    return <div className="p-4 text-sm text-gray-500 italic border-t border-gray-700 h-1/2">No element selected</div>;
  }

  const handleChange = (field: string, value: number | string) => {
    updateElement(selectedEl.id, { [field]: value });
  };

  return (
    <div className="flex flex-col h-1/2 bg-gray-800 p-4 border-t border-gray-700 overflow-y-auto text-sm">
      <h3 className="font-semibold text-gray-400 uppercase tracking-wider mb-4">Properties</h3>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-gray-400 text-xs mb-1">X</label>
          <input 
            type="number" 
            value={Math.round(selectedEl.x)} 
            onChange={(e) => handleChange('x', parseFloat(e.target.value))}
            className="w-full bg-gray-700 rounded px-2 py-1 text-white"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-xs mb-1">Y</label>
          <input 
            type="number" 
            value={Math.round(selectedEl.y)} 
            onChange={(e) => handleChange('y', parseFloat(e.target.value))}
            className="w-full bg-gray-700 rounded px-2 py-1 text-white"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-xs mb-1">Width</label>
          <input 
            type="number" 
            value={Math.round(selectedEl.width)} 
            onChange={(e) => handleChange('width', parseFloat(e.target.value))}
            className="w-full bg-gray-700 rounded px-2 py-1 text-white"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-xs mb-1">Height</label>
          <input 
            type="number" 
            value={Math.round(selectedEl.height)} 
            onChange={(e) => handleChange('height', parseFloat(e.target.value))}
            className="w-full bg-gray-700 rounded px-2 py-1 text-white"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-xs mb-1">Rotation</label>
          <input 
            type="number" 
            value={Math.round(selectedEl.rotation)} 
            onChange={(e) => handleChange('rotation', parseFloat(e.target.value))}
            className="w-full bg-gray-700 rounded px-2 py-1 text-white"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-xs mb-1">Opacity</label>
          <input 
            type="number" 
            step="0.1"
            min="0" max="1"
            value={selectedEl.opacity} 
            onChange={(e) => handleChange('opacity', parseFloat(e.target.value))}
            className="w-full bg-gray-700 rounded px-2 py-1 text-white"
          />
        </div>
      </div>
    </div>
  );
};
