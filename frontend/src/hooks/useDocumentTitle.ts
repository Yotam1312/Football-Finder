import { useEffect } from 'react';

const SITE_NAME = 'Football Finder';

// useDocumentTitle — sets the browser tab title for the current page.
//   useDocumentTitle('Stadium Guide')  →  "Stadium Guide | Football Finder"
//   useDocumentTitle(undefined)        →  "Football Finder" (e.g. while data is still loading)
// Pages with dynamic titles (a match, a team, a stadium) pass the name once it has loaded.
export const useDocumentTitle = (title: string | undefined | null) => {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  }, [title]);
};
