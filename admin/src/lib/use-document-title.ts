import { useEffect } from "react";

export const useDocumentTitle = (title: string) => {
  useEffect(() => {
    document.title = `${title} · TrendTrove Admin`;
  }, [title]);
};
