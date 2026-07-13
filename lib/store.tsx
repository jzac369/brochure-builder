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
  duplicatePage: (id: string) => void;
  reorderPages: (fromIndex: number, toIndex: number) => void;
  setPageBackground: (color: string) => void;
  setPageBackgroundImage: (src: string | null) => void;
  setPageSize: (width: number, height: number) => void;
  setProjectName: (name: string) => void;
  addElement: (el: CanvasElement) => void;
  updateElement: (id: string, patch: Partial<CanvasElement>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  copyElement: (id: string) => void;
  pasteElement: () => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  moveForward: (id: string) => void;
  moveBackward: (id: string) => void;
  toggleLock: (id: string) => void;
  loadProject: (p: Project) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  lastSavedAt: number | null;
}

const EditorContext = createContext<EditorContextValue | null>(null);

function blankProject(): Project {
  const page: Page = { id: newId(), background: "#ffffff", backgroundImage: null, elements: [] };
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
  const clipboard = useRef<CanvasElement | null>(null);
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
    commit((p) => ({
      ...p,
      pages: [...p.pages, { id: newId(), background: "#ffffff", backgroundImage: null, elements: [] }],
    }));

  const deletePage = (id: string) =>
    commit((p) => (p.pages.length <= 1 ? p : { ...p, pages: p.pages.filter((pg) => pg.id !== id) }));

  const duplicatePage = (id: string) =>
    commit((p) => {
      const idx = p.pages.findIndex((pg) => pg.id === id);
      if (idx === -1) return p;
      const src = p.pages[idx];
      const copy: Page = {
        ...src,
        id: newId(),
        elements: src.elements.map((el) => ({ ...el, id: newId() })),
      };
      const pages = [...p.pages];
      pages.splice(idx + 1, 0, copy);
      return { ...p, pages };
    });

  const reorderPages = (fromIndex: number, toIndex: number) =>
    commit((p) => {
      const pages = [...p.pages];
      const [moved] = pages.splice(fromIndex, 1);
      pages.splice(toIndex, 0, moved);
      return { ...p, pages };
    });

  const currentPageId = state.project.pages[state.currentPageIndex]?.id;

  const setPageBackground = (color: string) =>
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => (pg.id === currentPageId ? { ...pg, background: color } : pg)),
    }));

  const setPageBackgroundImage = (src: string | null) =>
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => (pg.id === currentPageId ? { ...pg, backgroundImage: src } : pg)),
    }));

  const setPageSize = (width: number, height: number) =>
    commit((p) => ({ ...p, pageWidth: width, pageHeight: height }));

  const setProjectName = (name: string) => commit((p) => ({ ...p, name }));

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

  const deleteElement = (id: string) => {
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => ({ ...pg, elements: pg.elements.filter((el) => el.id !== id) })),
    }));
    setState((s) => ({ ...s, selectedElementId: s.selectedElementId === id ? null : s.selectedElementId }));
  };

  const duplicateElement = (id: string) => {
    const newElId = newId();
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => {
        const found = pg.elements.find((el) => el.id === id);
        if (!found) return pg;
        const copy = { ...found, id: newElId, x: found.x + 20, y: found.y + 20 };
        return { ...pg, elements: [...pg.elements, copy] };
      }),
    }));
    setState((s) => ({ ...s, selectedElementId: newElId }));
  };

  const copyElement = (id: string) => {
    const page = state.project.pages[state.currentPageIndex];
    const found = page?.elements.find((el) => el.id === id);
    if (found) clipboard.current = found;
  };

  const pasteElement = () => {
    if (!clipboard.current) return;
    const newElId = newId();
    const source = clipboard.current;
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) =>
        pg.id === currentPageId
          ? { ...pg, elements: [...pg.elements, { ...source, id: newElId, x: source.x + 24, y: source.y + 24 }] }
          : pg
      ),
    }));
    setState((s) => ({ ...s, selectedElementId: newElId }));
  };

  const reorderWithinPage = (id: string, reorder: (elements: CanvasElement[], idx: number) => CanvasElement[]) =>
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => {
        if (pg.id !== currentPageId) return pg;
        const idx = pg.elements.findIndex((el) => el.id === id);
        if (idx === -1) return pg;
        return { ...pg, elements: reorder(pg.elements, idx) };
      }),
    }));

  const bringToFront = (id: string) =>
    reorderWithinPage(id, (els, idx) => {
      const copy = [...els];
      const [el] = copy.splice(idx, 1);
      copy.push(el);
      return copy;
    });

  const sendToBack = (id: string) =>
    reorderWithinPage(id, (els, idx) => {
      const copy = [...els];
      const [el] = copy.splice(idx, 1);
      copy.unshift(el);
      return copy;
    });

  const moveForward = (id: string) =>
    reorderWithinPage(id, (els, idx) => {
      if (idx >= els.length - 1) return els;
      const copy = [...els];
      [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
      return copy;
    });

  const moveBackward = (id: string) =>
    reorderWithinPage(id, (els, idx) => {
      if (idx <= 0) return els;
      const copy = [...els];
      [copy[idx], copy[idx - 1]] = [copy[idx - 1], copy[idx]];
      return copy;
    });

  const toggleLock = (id: string) =>
    commit((p) => ({
      ...p,
      pages: p.pages.map((pg) => ({
        ...pg,
        elements: pg.elements.map((el) => (el.id === id ? { ...el, locked: !el.locked } : el)),
      })),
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
    duplicatePage,
    reorderPages,
    setPageBackground,
    setPageBackgroundImage,
    setPageSize,
    setProjectName,
    addElement,
    updateElement,
    deleteElement,
    duplicateElement,
    copyElement,
    pasteElement,
    bringToFront,
    sendToBack,
    moveForward,
    moveBackward,
    toggleLock,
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
