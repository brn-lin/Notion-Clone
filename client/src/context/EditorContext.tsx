import { createContext, useContext, useState } from "react";

import type { ReactNode } from "react";

type EditorContextType = {
  selectedPageId: string | null;
  setSelectedPageId: (pageId: string | null) => void;
  currentItemId: string | null;
  setCurrentItemId: (itemId: string | null) => void;
};

type EditorProviderProps = {
  children: ReactNode;
};

const EditorContext = createContext<EditorContextType | undefined>(undefined);

export const EditorProvider = ({ children }: EditorProviderProps) => {
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);

  const [currentItemId, setCurrentItemId] = useState<string | null>(null);

  return (
    <EditorContext.Provider
      value={{
        selectedPageId,
        setSelectedPageId,
        currentItemId,
        setCurrentItemId,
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
