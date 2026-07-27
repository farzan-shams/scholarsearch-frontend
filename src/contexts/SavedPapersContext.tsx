"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import * as api from "@/lib/api";

interface SavedPapersContextValue {
  isSaved: (paperId: string) => boolean;
  toggleSave: (paperId: string) => Promise<void>;
}

const SavedPapersContext = createContext<SavedPapersContextValue | undefined>(undefined);

export function SavedPapersProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    function resetSavedIds() {
      setSavedIds(new Set());
    }

    if (!user) {
      resetSavedIds();
      return;
    }
    api.getSavedPaperIds().then((ids) => setSavedIds(new Set(ids)));
  }, [user]);

  function isSaved(paperId: string): boolean {
    return savedIds.has(paperId);
  }

  async function toggleSave(paperId: string): Promise<void> {
    const wasSaved = savedIds.has(paperId);

    setSavedIds((prev) => {
      const next = new Set(prev);
      if (wasSaved) {
        next.delete(paperId);
      } else {
        next.add(paperId);
      }
      return next;
    });

    try {
      if (wasSaved) {
        await api.unsavePaper(paperId);
      } else {
        await api.savePaper(paperId);
      }
    } catch {
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) {
          next.add(paperId);
        } else {
          next.delete(paperId);
        }
        return next;
      });
    }
  }

  return (
    <SavedPapersContext.Provider value={{ isSaved, toggleSave }}>
      {children}
    </SavedPapersContext.Provider>
  );
}

export function useSavedPapers(): SavedPapersContextValue {
  const context = useContext(SavedPapersContext);
  if (!context) {
    throw new Error("useSavedPapers must be used within a SavedPapersProvider");
  }
  return context;
}