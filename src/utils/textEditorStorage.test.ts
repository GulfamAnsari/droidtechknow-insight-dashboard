import { describe, expect, it } from "bun:test";
import {
  createTextEditorDocument,
  loadTextEditorWorkspace,
  saveTextEditorWorkspace,
  TEXT_EDITOR_STORAGE_KEY,
  type TextEditorStorage,
} from "./textEditorStorage";

class MemoryStorage implements TextEditorStorage {
  private readonly values = new Map<string, string>();

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

describe("text editor local storage", () => {
  it("restores every saved document and the active document", () => {
    const storage = new MemoryStorage();
    const first = createTextEditorDocument("First", "<p>First document</p>");
    const second = createTextEditorDocument("Second", "<p>Second document</p>");
    const workspace = { documents: [first, second], activeDocumentId: second.id };

    expect(saveTextEditorWorkspace(workspace, storage)).toBe(true);
    expect(loadTextEditorWorkspace(storage)).toEqual(workspace);
  });

  it("migrates the earlier single-document save into the document list", () => {
    const storage = new MemoryStorage();
    storage.setItem("text-editor-document-v1", JSON.stringify({ title: "Old note", content: "<p>Saved text</p>" }));

    const workspace = loadTextEditorWorkspace(storage);
    const migratedDocument = workspace.documents[0];

    expect(workspace.documents).toHaveLength(1);
    expect(migratedDocument?.title).toBe("Old note");
    expect(migratedDocument?.content).toBe("<p>Saved text</p>");
    expect(workspace.activeDocumentId).toBe(migratedDocument?.id);
  });

  it("reports a failed save when browser storage is full or unavailable", () => {
    const failingStorage: TextEditorStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota exceeded");
      },
    };
    const document = createTextEditorDocument();

    expect(saveTextEditorWorkspace({ documents: [document], activeDocumentId: document.id }, failingStorage)).toBe(false);
    expect(TEXT_EDITOR_STORAGE_KEY).toBe("text-editor-workspace-v1");
  });
});