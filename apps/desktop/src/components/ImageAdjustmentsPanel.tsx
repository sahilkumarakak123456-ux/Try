import { useCanvasStore } from '../stores/useCanvasStore';

export const ImageAdjustmentsPanel = () => {
  const { elements, selectedId, updateElement } = useCanvasStore();
  const selectedEl = elements.find(e => e.id === selectedId);

  if (!selectedEl || selectedEl.type !== 'image') {
    return <div className="p-4 text-sm text-gray-500 italic border-t border-gray-700 h-1/2">Select an image to adjust</div>;
  }

  // Fallback default props
  const adjustments = selectedEl.properties?.adjustments || {
    brightness: 0,
    contrast: 0,
    blurRadius: 0
  };

  const handleAdjust = (field: string, value: number) => {
    updateElement(selectedEl.id, {
      properties: {
        ...selectedEl.properties,
        adjustments: {
          ...adjustments,
          [field]: value
        }
      }
    });
  };

  return (
    <div className="flex flex-col h-1/2 bg-gray-800 p-4 border-t border-gray-700 overflow-y-auto text-sm">
      <h3 className="font-semibold text-gray-400 uppercase tracking-wider mb-4">Adjustments</h3>
      
      <div className="space-y-4">
        <div>
          <div className="flex justify-between">
            <label className="text-gray-400 text-xs">Brightness</label>
            <span className="text-xs text-gray-300">{adjustments.brightness}</span>
          </div>
          <input 
            type="range" 
            min="-1" 
            max="1" 
            step="0.05"
            value={adjustments.brightness} 
            onChange={(e) => handleAdjust('brightness', parseFloat(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>

        <div>
          <div className="flex justify-between">
            <label className="text-gray-400 text-xs">Contrast</label>
            <span className="text-xs text-gray-300">{adjustments.contrast}</span>
          </div>
          <input 
            type="range" 
            min="-100" 
            max="100" 
            step="1"
            value={adjustments.contrast} 
            onChange={(e) => handleAdjust('contrast', parseFloat(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>

        <div>
          <div className="flex justify-between">
            <label className="text-gray-400 text-xs">Blur</label>
            <span className="text-xs text-gray-300">{adjustments.blurRadius}</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="40" 
            step="1"
            value={adjustments.blurRadius} 
            onChange={(e) => handleAdjust('blurRadius', parseFloat(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>
      </div>
    </div>
  );
};
