import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function fuzzySearch(text: string, query: string): boolean {
  const t = text.toLowerCase();
  const q = query.toLowerCase().trim();
  
  if (!q) return true;
  if (t.includes(q)) return true;
  
  // Simple typo tolerance for queries > 3 chars
  if (q.length <= 3) return false;
  
  // Levenshtein-like distance check (max 2 edits)
  const maxEdits = 2;
  const words = t.split(/\s+/);
  
  return words.some(word => {
    if (word.includes(q) || q.includes(word)) return true;
    
    // Check distance between word and query if they are similar in length
    if (Math.abs(word.length - q.length) > maxEdits) return false;
    
    let edits = 0;
    let i = 0;
    let j = 0;
    
    while (i < word.length && j < q.length) {
      if (word[i] === q[j]) {
        i++;
        j++;
      } else {
        edits++;
        if (edits > maxEdits) return false;
        
        if (word.length > q.length) i++;
        else if (q.length > word.length) j++;
        else { i++; j++; }
      }
    }
    edits += (word.length - i) + (q.length - j);
    return edits <= maxEdits;
  });
}
