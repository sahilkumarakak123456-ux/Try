import { useState, useEffect } from 'react';
import axios from 'axios';

export const AssetLibrary = () => {
  const [assets, setAssets] = useState<any[]>([]);
  const [type, setType] = useState('sticker');

  const fetchAssets = async () => {
    try {
      const res = await axios.get(`http://localhost:3003/api/core/assets?type=${type}`);
      setAssets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [type]);

  const handleImport = async () => {
    const electron = (window as any).electronAPI;
    if (!electron) return alert('Must run in Electron');
    const filePaths = await electron.selectPhotos();
    if (!filePaths || !filePaths.length) return;
    try {
      await axios.post('http://localhost:3003/api/core/assets/import', { filePaths, type });
      await fetchAssets();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 p-2 border-r border-gray-700">
      <div className="flex justify-between items-center mb-2">
        <select 
          value={type} 
          onChange={(e) => setType(e.target.value)}
          className="bg-gray-700 text-white text-xs p-1 rounded border-none outline-none"
        >
          <option value="sticker">Stickers</option>
          <option value="background">Backgrounds</option>
          <option value="frame">Frames</option>
          <option value="shape">Shapes</option>
        </select>
        <button 
          onClick={handleImport}
          className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-2 py-1 rounded"
        >
          + Add
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 overflow-y-auto">
        {assets.map(a => (
          <div key={a.id} className="bg-gray-700 rounded p-1 cursor-move"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('URL', `http://localhost:3003${a.url}`);
            }}
          >
            <img 
              src={`http://localhost:3003${a.previewUrl || a.url}`} 
              alt={a.name} 
              className="w-full h-20 object-contain"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
