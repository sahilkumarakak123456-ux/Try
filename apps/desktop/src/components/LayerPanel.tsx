import { useCanvasStore } from '../stores/useCanvasStore';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

export const LayerPanel = () => {
  const { elements, setElements, selectedId, selectElement, updateElement, deleteElement } = useCanvasStore();

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const items = Array.from(elements);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    // Update zIndex for all items based on new array order
    items.forEach((item, index) => {
      item.zIndex = index;
    });
    
    setElements(items);
  };

  return (
    <div className="flex flex-col h-1/2 border-b border-gray-700">
      <div className="p-3 border-b border-gray-700 flex justify-between items-center">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Layers</h3>
        {selectedId && (
          <button 
            onClick={() => deleteElement(selectedId)}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Delete
          </button>
        )}
      </div>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="layers">
          {(provided) => (
            <div 
              {...provided.droppableProps} 
              ref={provided.innerRef}
              className="flex-1 overflow-y-auto p-2"
            >
              {[...elements].reverse().map((el, index) => {
                const actualIndex = elements.length - 1 - index;
                return (
                  <Draggable key={el.id} draggableId={el.id} index={actualIndex}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        onClick={() => selectElement(el.id)}
                        className={`flex items-center justify-between p-2 mb-1 text-sm rounded cursor-pointer ${selectedId === el.id ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
                      >
                        <span className="truncate flex-1">{el.type} Layer ({el.id.slice(0,4)})</span>
                        <div className="flex gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); updateElement(el.id, { hidden: !el.hidden }); }}
                            className={`text-xs ${el.hidden ? 'text-gray-400' : 'text-gray-100'}`}
                          >
                            {el.hidden ? 'Show' : 'Hide'}
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); updateElement(el.id, { locked: !el.locked }); }}
                            className={`text-xs ${el.locked ? 'text-red-400' : 'text-gray-100'}`}
                          >
                            {el.locked ? 'Unlock' : 'Lock'}
                          </button>
                        </div>
                      </div>
                    )}
                  </Draggable>
                );
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
};
