import { useEffect } from "react";

const SUFFIX = "TrendTrove";

export const useDocumentTitle = (title?: string) => {
  useEffect(() => {
    document.title = title ? `${title} · ${SUFFIX}` : `${SUFFIX}: Clothing for Men, Women and Kids`;
  }, [title]);
};
