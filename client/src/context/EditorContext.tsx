import { createContext, useContext, useState } from "react";

import type { ReactNode } from "react";

type EditorContextType = {
  selectedPageId: string | null;
  setSelectedPageId: (pageId: string | null) => void;
  currentItemId: string | null;
  setCurrentItemId: (itemId: string | null) => void;

  // Create new page request
  createPageRequest: number;
  requestCreatePage: () => void;

  // Refresh root pages request
  rootPagesRefreshRequest: number;
  requestRootPagesRefresh: () => void;
};

type EditorProviderProps = {
  children: ReactNode;
};

const EditorContext = createContext<EditorContextType | undefined>(undefined);

export const EditorProvider = ({ children }: EditorProviderProps) => {
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);

  const [currentItemId, setCurrentItemId] = useState<string | null>(null);

  // Tracks requests to create a new page
  const [createPageRequest, setCreatePageRequest] = useState(0);

  // Tracks requests to refresh root pages
  const [rootPagesRefreshRequest, setRootPagesRefreshRequest] = useState(0);

  // Increments the page creation request counter to notify CenterEditor
  const requestCreatePage = () => {
    setCreatePageRequest((prev) => prev + 1);
  };

  // Increments the root pages refresh counter to notify Sidebar
  const requestRootPagesRefresh = () => {
    setRootPagesRefreshRequest((prev) => prev + 1);
  };

  return (
    <EditorContext.Provider
      value={{
        selectedPageId,
        setSelectedPageId,
        currentItemId,
        setCurrentItemId,
        createPageRequest,
        requestCreatePage,
        rootPagesRefreshRequest,
        requestRootPagesRefresh,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
};

// Custom hook for cleaner usage
export const useEditor = () => {
  const context = useContext(EditorContext);

  if (!context) {
    throw new Error("useEditor must be used within an EditorProvider");
  }

  return context;
};
