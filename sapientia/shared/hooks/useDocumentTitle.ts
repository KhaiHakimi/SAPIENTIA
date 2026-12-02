'use client';

import { useEffect } from 'react';

/**
 * Keeps the browser tab's title in step with a page's chosen language. The page's metadata title is static (Bahasa Melayu)
 * because the language choice lives in the browser; this replaces it once the page has loaded and whenever the title changes.
 */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
