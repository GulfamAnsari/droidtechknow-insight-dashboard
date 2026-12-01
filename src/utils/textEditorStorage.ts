export type TextEditorDocument = {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
};

export type TextEditorWorkspace = {
  documents: TextEditorDocument[];
  activeDocumentId: string;
};

export type TextEditorStorage = Pick<Storage, "getItem" | "setItem">;

export const TEXT_EDITOR_STORAGE_KEY = "text-editor-workspace-v1";
const LEGACY_STORAGE_KEY = "text-editor-document-v1";
const DEFAULT_TITLE = "Untitled document";

const getStorage = (): TextEditorStorage | undefined => {
  try {
    if (typeof window !== "undefined") return window.localStorage;
  } catch {
    return undefined;
  }
  return undefined;
};

const createId = () => {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `doc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export const createTextEditorDocument = (
  title = DEFAULT_TITLE,
  content = "<p></p>",
): TextEditorDocument => ({
  id: createId(),
  title,
  content,
  updatedAt: new Date().toISOString(),
});

export const createEmptyTextEditorWorkspace = (): TextEditorWorkspace => {
  const document = createTextEditorDocument();
  return { documents: [document], activeDocumentId: document.id };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isStoredDocument = (value: unknown): value is TextEditorDocument => {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" && typeof value.title === "string" && typeof value.content === "string";
};

const normalizeDocuments = (value: unknown): TextEditorDocument[] => {
  if (!Array.isArray(value)) return [];
  return value.filter(isStoredDocument).map((document) => ({
    ...document,
    updatedAt: typeof document.updatedAt === "string" ? document.updatedAt : new Date().toISOString(),
  }));
};

export const loadTextEditorWorkspace = (storage = getStorage()): TextEditorWorkspace => {
  if (!storage) return createEmptyTextEditorWorkspace();

  try {
    const savedWorkspace = storage.getItem(TEXT_EDITOR_STORAGE_KEY);
    if (savedWorkspace) {
      const parsed: unknown = JSON.parse(savedWorkspace);
      if (isRecord(parsed)) {
        const documents = normalizeDocuments(parsed.documents);
        if (documents.length > 0) {
          const requestedActiveId = parsed.activeDocumentId;
          const activeDocumentId = documents.some((document) => document.id === requestedActiveId)
            ? String(requestedActiveId)
            : documents[0]?.id ?? "";
          return { documents, activeDocumentId };
        }
      }
    }

    const legacyDocument = storage.getItem(LEGACY_STORAGE_KEY);
    if (legacyDocument) {
      const parsed: unknown = JSON.parse(legacyDocument);
      if (isRecord(parsed)) {
        const document = createTextEditorDocument(
          typeof parsed.title === "string" ? parsed.title : DEFAULT_TITLE,
          typeof parsed.content === "string" ? parsed.content : "<p></p>",
        );
        return { documents: [document], activeDocumentId: document.id };
      }
    }
  } catch {
    return createEmptyTextEditorWorkspace();
  }

  return createEmptyTextEditorWorkspace();
};

export const saveTextEditorWorkspace = (
  workspace: TextEditorWorkspace,
  storage = getStorage(),
): boolean => {
  if (!storage) return false;
  try {
    storage.setItem(TEXT_EDITOR_STORAGE_KEY, JSON.stringify(workspace));
    return true;
  } catch {
    return false;
  }
};