import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface BookmarkNode {
  id: string;
  title: string;
  url?: string;
  addDate?: string;
  icon?: string;
  children?: BookmarkNode[];
  parentId?: string;
  type: 'folder' | 'link';
}

export const parseBookmarks = (htmlContent: string): BookmarkNode[] => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlContent, "text/html");
  
  const traverse = (element: Element, parentId: string | null = null): BookmarkNode[] => {
    const nodes: BookmarkNode[] = [];
    const children = Array.from(element.children);
    
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      
      if (child.tagName === "DT") {
        const h3 = child.querySelector("h3");
        const a = child.querySelector("a");
        
        // Check for DL inside DT
        let dl = child.querySelector("dl");
        
        // If not found, check if the next sibling is a DL (common in some exports)
        if (!dl && child.nextElementSibling?.tagName === "DL") {
          dl = child.nextElementSibling as HTMLDListElement;
        }

        if (h3) {
          // It's a folder
          const folderId = crypto.randomUUID();
          const folderNode: BookmarkNode = {
            id: folderId,
            title: h3.textContent || "Untitled Folder",
            addDate: h3.getAttribute("add_date") || undefined,
            type: 'folder',
            parentId: parentId || undefined,
            children: dl ? traverse(dl, folderId) : []
          };
          nodes.push(folderNode);
        } else if (a) {
          // It's a link
          const linkNode: BookmarkNode = {
            id: crypto.randomUUID(),
            title: a.textContent || "Untitled Link",
            url: a.getAttribute("href") || undefined,
            addDate: a.getAttribute("add_date") || undefined,
            icon: a.getAttribute("icon") || undefined,
            type: 'link',
            parentId: parentId || undefined
          };
          nodes.push(linkNode);
        }
      }
    }
    return nodes;
  };

  // Find the main DL. Usually it's the first DL in body.
  const mainDL = doc.querySelector("dl");
  if (mainDL) {
    return traverse(mainDL);
  }
  
  return [];
};

export const flattenBookmarks = (nodes: BookmarkNode[]): BookmarkNode[] => {
  let flat: BookmarkNode[] = [];
  for (const node of nodes) {
    flat.push(node);
    if (node.children) {
      flat = flat.concat(flattenBookmarks(node.children));
    }
  }
  return flat;
};
