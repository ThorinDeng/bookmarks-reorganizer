import React, { useState } from 'react';
import { BookmarkNode } from '@/lib/utils';
import { ChevronRight, ChevronDown, Folder, Globe, Link as LinkIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface BookmarkTreeProps {
  nodes: BookmarkNode[];
  level?: number;
  onSelect?: (node: BookmarkNode) => void;
}

export function BookmarkTree({ nodes, level = 0, onSelect }: BookmarkTreeProps) {
  if (!nodes || nodes.length === 0) return null;

  return (
    <div className="pl-2">
      {nodes.map((node) => (
        <TreeNode key={node.id} node={node} level={level} onSelect={onSelect} />
      ))}
    </div>
  );
}

interface TreeNodeProps {
  node: BookmarkNode;
  level: number;
  onSelect?: (node: BookmarkNode) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({ node, level, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = node.children && node.children.length > 0;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasChildren) {
      setIsOpen(!isOpen);
    }
    onSelect?.(node);
  };

  return (
    <div className="select-none">
      <div 
        className={cn(
          "flex items-center py-1 px-2 rounded-md hover:bg-gray-100 cursor-pointer transition-colors",
          level === 0 && "font-medium"
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={handleToggle}
      >
        <span className="mr-1 text-gray-400 w-4 h-4 flex items-center justify-center">
          {hasChildren && (
            isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          )}
        </span>
        
        <span className="mr-2 text-indigo-500">
          {node.type === 'folder' ? (
            <Folder size={16} className={cn(isOpen ? "fill-indigo-100" : "")} />
          ) : (
            <Globe size={16} className="text-gray-400" />
          )}
        </span>
        
        <span className="truncate text-sm text-gray-700">{node.title}</span>
        
        {node.type === 'link' && (
          <a 
            href={node.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="ml-auto text-gray-300 hover:text-indigo-500 p-1"
            onClick={(e) => e.stopPropagation()}
          >
            <LinkIcon size={12} />
          </a>
        )}
      </div>

      <AnimatePresence>
        {isOpen && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <BookmarkTree nodes={node.children!} level={level + 1} onSelect={onSelect} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
