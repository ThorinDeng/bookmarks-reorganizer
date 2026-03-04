import { GoogleGenAI } from "@google/genai";
import { BookmarkNode } from "@/lib/utils";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function suggestCategories(bookmarks: BookmarkNode[]): Promise<{ category: string; bookmarkIds: string[] }[]> {
  // Filter only links, ignore existing folders for now to reorganize everything
  const links = bookmarks.filter(b => b.type === 'link');
  
  if (links.length === 0) return [];

  // Limit to 100 links for this demo to avoid token limits and latency
  const linksToProcess = links.slice(0, 100);
  
  const prompt = `
    You are a professional organizer. I have a list of bookmarks. 
    Please group them into logical categories (e.g., "Development", "News", "Shopping", "Entertainment", "Tools").
    Return a JSON object where keys are category names and values are arrays of bookmark IDs.
    
    Bookmarks:
    ${linksToProcess.map(l => `- ID: ${l.id}, Title: ${l.title}, URL: ${l.url}`).join('\n')}
    
    Output JSON format:
    {
      "categories": [
        { "name": "Category Name", "ids": ["id1", "id2"] }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const result = JSON.parse(text);
    return result.categories.map((c: any) => ({
      category: c.name,
      bookmarkIds: c.ids
    }));
  } catch (error) {
    console.error("Error calling Gemini:", error);
    throw error;
  }
}
