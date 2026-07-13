"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { Project, Page, CanvasElement } from "./types";
import { newId } from "./id";

const STORAGE_KEY = "brochure-builder:project";

interface EditorState {
  project: Project;
  currentPageIndex: number;
  selectedElementId: string | null;
}

interface EditorContextValue extends EditorState {
  setCurrentPageIndex: (i: number) => void;
  selectElement: (id: string | null) => void;
  addPage: () => void;
  deletePage: (id: string) => void;
  reorderPages: (fromIndex: number, toIndex: number) => void;
  addElement: (el: CanvasElement) => void;
  updateElement: (id: string, patch: Partial<CanvasElement>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  loadProject: (p: Project) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  lastSavedAt: number | null;
}

const EditorContext = createContext<EditorContextValue | null>(null);

function blankProject(): Project {
  const page: Page = { id: newId(), background: "#ffffff", elements: [] };
  return { id: newId(), name: "Nový projekt", pageWidth: 794, pageHeight: 1123, pages: [page] };
}

export function EditorProvider({ initialProject, children }: { initialProject?: Project; children: ReactNode }) {
  const [state, setState] = useState<EditorState>(() => ({
    project: initialProject ?? blankProject(),
    currentPageIndex: 0,
    selectedElementId: null,
  }));
  const past = useRef<Project[]>([]);
  const future = useRef<Project[]>([]);
  const [historyTick, setHistoryTick] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const commit = useCallback((updater: (p: Project) => Project) => {
    setState((s) => {
      past.current.push(s.project);
      if (past.current.length > 50) past.current.shift();
      future.current = [];
      setHistoryTick((t) => t + 1);
      return { ...s, project: updater(s.project) };
    });
  }, []);

  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.project));
        setLastSavedAt(Date.now());
      } catch {
        // storage unavailable, ignore
      }
    }, 600);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state.project]);

  const setCurrentPageIndex = (i: number) => setState((s) => ({ ...s, currentPageIndex: i, selectedElementId: null }));
  const selectElement = (id: string | null) => setState((s) => ({ ...s, selectedElementId: id }));

  const addPage = () =>
    commit((p) => ({ ...p, pages: [...p.pages, { id: newId(), background: "#ffffff", elements: [] }] }));

  const deletePage = (id: string) =>
    commit((p) => (p.pages.length <= 1 ? p : { ...p, pages: p.pages.filter((pg) => pg.id !== id) }));

  const reorderPages = (fromIndex: number, toIndex: number) =>
    commit((p) => {
      const pages = [...p.pages];
      const [moved] = pages.splice(fromIndex, 1);
      pages.splice(toIndex, 0, moved);
      return { ...p, pages };
    });

  const currentPageId = state.project.pages[state.currentPageIndex]?.id;

  const addElement = (el: CanvasElement) => {
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => (pg.id === currentPageId ? { ...pg, elements: [...pg.elements, el] } : pg)),
    }));
    setState((s) => ({ ...s, selectedElementId: el.id }));
  };

  const updateElement = (id: string, patch: Partial<CanvasElement>) =>
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => ({
        ...pg,
        elements: pg.elements.map((el) => (el.id === id ? ({ ...el, ...patch } as CanvasElement) : el)),
      })),
    }));

  const deleteElement = (id: string) =>
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => ({ ...pg, elements: pg.elements.filter((el) => el.id !== id) })),
    }));

  const duplicateElement = (id: string) =>
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => {
        const found = pg.elements.find((el) => el.id === id);
        if (!found) return pg;
        const copy = { ...found, id: newId(), x: found.x + 20, y: found.y + 20 };
        return { ...pg, elements: [...pg.elements, copy] };
      }),
    }));

  const loadProject = (p: Project) => {
    past.current = [];
    future.current = [];
    setState({ project: p, currentPageIndex: 0, selectedElementId: null });
  };

  const undo = () => {
    if (past.current.length === 0) return;
    setState((s) => {
      const prev = past.current.pop()!;
      future.current.push(s.project);
      setHistoryTick((t) => t + 1);
      return { ...s, project: prev, selectedElementId: null };
    });
  };

  const redo = () => {
    if (future.current.length === 0) return;
    setState((s) => {
      const next = future.current.pop()!;
      past.current.push(s.project);
      setHistoryTick((t) => t + 1);
      return { ...s, project: next, selectedElementId: null };
    });
  };

  const value: EditorContextValue = {
    ...state,
    setCurrentPageIndex,
    selectElement,
    addPage,
    deletePage,
    reorderPages,
    addElement,
    updateElement,
    deleteElement,
    duplicateElement,
    loadProject,
    undo,
    redo,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    lastSavedAt,
  };
  // historyTick forces re-render so canUndo/canRedo stay fresh
  void historyTick;

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditor() {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error("useEditor must be used within EditorProvider");
  return ctx;
}

export function loadFromStorage(): Project | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Project) : null;
  } catch {
    return null;
  }
}
