import React, { useState, useMemo } from 'react';
import { BookmarkNode, cn } from '@/lib/utils';
import { suggestCategories } from '@/services/gemini';
import { Loader2, Wand2, Check, X, GripVertical } from 'lucide-react';
import { motion } from 'motion/react';
import { DndContext, DragOverlay, useDraggable, useDroppable, DragEndEvent, DragStartEvent } from '@dnd-kit/core';

interface AutoOrganizerProps {
  bookmarks: BookmarkNode[];
  onApply: (newStructure: BookmarkNode[]) => void;
}

interface Category {
  id: string;
  name: string;
  bookmarkIds: string[];
}

export function AutoOrganizer({ bookmarks, onApply }: AutoOrganizerProps) {
  // ... (rest of the component logic remains same until return)
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Map of all bookmarks for quick lookup
  const bookmarkMap = useMemo(() => {
    const map = new Map<string, BookmarkNode>();
    const traverse = (nodes: BookmarkNode[]) => {
      nodes.forEach(n => {
        map.set(n.id, n);
        if (n.children) traverse(n.children);
      });
    };
    traverse(bookmarks);
    return map;
  }, [bookmarks]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const allLinks: BookmarkNode[] = [];
      const traverse = (nodes: BookmarkNode[]) => {
        nodes.forEach(n => {
          if (n.type === 'link') allLinks.push(n);
          if (n.children) traverse(n.children);
        });
      };
      traverse(bookmarks);

      const result = await suggestCategories(allLinks);
      setCategories(result.map(c => ({
        id: crypto.randomUUID(),
        name: c.category,
        bookmarkIds: c.bookmarkIds
      })));
    } catch (err) {
      setError("Failed to analyze bookmarks. Please try again.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || !categories) return;

    const activeBookmarkId = active.id as string;
    const overCategoryId = over.id as string;

    // Find source category
    const sourceCategory = categories.find(c => c.bookmarkIds.includes(activeBookmarkId));
    const targetCategory = categories.find(c => c.id === overCategoryId);

    if (sourceCategory && targetCategory && sourceCategory !== targetCategory) {
      setCategories(categories.map(c => {
        if (c.id === sourceCategory.id) {
          return { ...c, bookmarkIds: c.bookmarkIds.filter(id => id !== activeBookmarkId) };
        }
        if (c.id === targetCategory.id) {
          return { ...c, bookmarkIds: [...c.bookmarkIds, activeBookmarkId] };
        }
        return c;
      }));
    }
  };

  const handleApply = () => {
    if (!categories) return;

    const newStructure: BookmarkNode[] = categories.map(cat => ({
      id: cat.id,
      title: cat.name,
      type: 'folder',
      children: cat.bookmarkIds.map(id => {
        const found = bookmarkMap.get(id);
        return found ? { ...found, parentId: undefined } : null;
      }).filter((n): n is BookmarkNode => n !== null)
    }));

    onApply(newStructure);
    setCategories(null);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-indigo-500" />
          AI Organizer
        </h3>
      </div>

      {!categories && !isAnalyzing && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <button
            onClick={handleAnalyze}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <Wand2 size={20} />
            Analyze & Suggest Categories
          </button>
          <p className="mt-4 text-gray-500 text-sm max-w-md text-center">
            Gemini will analyze your bookmarks and suggest logical categories. You can then drag and drop to refine the suggestions.
          </p>
        </div>
      )}

      {isAnalyzing && (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin mb-2 text-indigo-500" />
          <p>Analyzing your bookmarks with Gemini...</p>
        </div>
      )}

      {error && (
        <div className="text-red-500 text-sm mt-2 p-3 bg-red-50 rounded-lg shrink-0">
          {error}
        </div>
      )}

      {categories && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex justify-between items-center mb-4 shrink-0">
            <h4 className="font-medium text-gray-700">Drag to refine suggestions:</h4>
            <div className="flex gap-2">
              <button
                onClick={() => setCategories(null)}
                className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                className="px-3 py-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
              >
                Apply Changes
              </button>
            </div>
          </div>
          
          <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
              <div className="flex gap-4 h-full min-w-max">
                {categories.map((cat) => (
                  <CategoryColumn 
                    key={cat.id} 
                    category={cat} 
                    bookmarkMap={bookmarkMap} 
                  />
                ))}
              </div>
            </div>
            <DragOverlay>
              {activeId ? (
                <div className="bg-white p-2 rounded shadow-lg border border-indigo-200 w-64 truncate opacity-80">
                  {bookmarkMap.get(activeId)?.title}
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}
    </div>
  );
}

interface CategoryColumnProps {
  category: Category;
  bookmarkMap: Map<string, BookmarkNode>;
}

const CategoryColumn: React.FC<CategoryColumnProps> = ({ category, bookmarkMap }) => {
  const { setNodeRef } = useDroppable({
    id: category.id,
  });

  return (
    <div 
      ref={setNodeRef}
      className="w-72 bg-gray-50 rounded-lg border border-gray-200 flex flex-col h-full max-h-[600px]"
    >
      <div className="p-3 border-b border-gray-200 bg-white rounded-t-lg sticky top-0 z-10">
        <h5 className="font-medium text-gray-800 flex justify-between items-center">
          {category.name}
          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-500">
            {category.bookmarkIds.length}
          </span>
        </h5>
      </div>
      <div className="p-2 overflow-y-auto flex-1 space-y-2">
        {category.bookmarkIds.map(id => {
          const node = bookmarkMap.get(id);
          if (!node) return null;
          return <DraggableBookmark key={id} node={node} />;
        })}
        {category.bookmarkIds.length === 0 && (
          <div className="h-20 flex items-center justify-center text-gray-400 text-sm italic border-2 border-dashed border-gray-200 rounded-lg m-2">
            Drop here
          </div>
        )}
      </div>
    </div>
  );
};

interface DraggableBookmarkProps {
  node: BookmarkNode;
}

const DraggableBookmark: React.FC<DraggableBookmarkProps> = ({ node }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: node.id,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        "bg-white p-2 rounded border border-gray-200 shadow-sm text-sm cursor-grab active:cursor-grabbing hover:border-indigo-300 transition-colors flex items-center gap-2",
        isDragging && "opacity-50"
      )}
    >
      <GripVertical size={14} className="text-gray-400 shrink-0" />
      <span className="truncate flex-1">{node.title}</span>
    </div>
  );
};

