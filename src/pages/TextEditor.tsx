import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import type { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import {
  Copy,
  Download,
  FileCode2,
  FileText,
  MoreHorizontal,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import DocumentSidebar from "@/components/text-editor/DocumentSidebar";
import RichTextToolbar from "@/components/text-editor/RichTextToolbar";
import {
  createTextEditorDocument,
  loadTextEditorWorkspace,
  saveTextEditorWorkspace,
  type TextEditorDocument,
  type TextEditorWorkspace,
} from "@/utils/textEditorStorage";

const FALLBACK_DOCUMENT: TextEditorDocument = {
  id: "text-editor-fallback",
  title: "Untitled document",
  content: "<p></p>",
  updatedAt: "",
};

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => {
  const escaped: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return escaped[character] ?? character;
});

const safeFileName = (title: string) =>
  (title.trim() || "untitled-document").replace(/[\\/:*?"<>|]+/g, "-").slice(0, 100);

const TextEditor = () => {
  const [workspace, setWorkspace] = useState<TextEditorWorkspace>(loadTextEditorWorkspace);
  const workspaceRef = useRef(workspace);
  const [saveStatus, setSaveStatus] = useState("Saving locally…");
  const [plainText, setPlainText] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [mobileDocumentsOpen, setMobileDocumentsOpen] = useState(false);

  const activeDocument = workspace.documents.find((document) => document.id === workspace.activeDocumentId)
    ?? workspace.documents[0]
    ?? FALLBACK_DOCUMENT;

  const persistWorkspace = useCallback((nextWorkspace: TextEditorWorkspace) => {
    workspaceRef.current = nextWorkspace;
    setWorkspace(nextWorkspace);
    setSaveStatus(saveTextEditorWorkspace(nextWorkspace) ? "Saved on this device" : "Could not save — browser storage is full or unavailable");
  }, []);

  useEffect(() => {
    setSaveStatus(saveTextEditorWorkspace(workspaceRef.current) ? "Saved on this device" : "Could not save — browser storage is full or unavailable");
  }, []);

  const updateDocument = useCallback((documentId: string, updates: Partial<Pick<TextEditorDocument, "title" | "content">>) => {
    const currentWorkspace = workspaceRef.current;
    const documents = currentWorkspace.documents.map((document) =>
      document.id === documentId
        ? { ...document, ...updates, updatedAt: new Date().toISOString() }
        : document,
    );
    persistWorkspace({ ...currentWorkspace, documents });
  }, [persistWorkspace]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: false, underline: false }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow" },
      }),
      Underline,
      Highlight.configure({ multicolor: false }),
      Image.configure({ allowBase64: false, inline: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TaskList,
      TaskItem.configure({ nested: true }),
      TableKit.configure({ table: { resizable: true } }),
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: activeDocument.content,
    onCreate: ({ editor: currentEditor }) => setPlainText(currentEditor.getText()),
    onUpdate: ({ editor: currentEditor }) => {
      setPlainText(currentEditor.getText());
      updateDocument(activeDocument.id, { content: currentEditor.getHTML() });
    },
    editorProps: {
      attributes: {
        class: "prose prose-neutral dark:prose-invert min-h-[55vh] max-w-none focus:outline-none prose-headings:font-semibold prose-p:leading-relaxed",
        spellcheck: "true",
      },
    },
  }, [activeDocument.id]);

  const wordCount = useMemo(() => {
    const trimmed = plainText.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [plainText]);

  const selectDocument = (documentId: string) => {
    const currentWorkspace = workspaceRef.current;
    if (!currentWorkspace.documents.some((document) => document.id === documentId)) return;
    persistWorkspace({ ...currentWorkspace, activeDocumentId: documentId });
    setMobileDocumentsOpen(false);
  };

  const createDocument = () => {
    const document = createTextEditorDocument();
    const currentWorkspace = workspaceRef.current;
    persistWorkspace({
      documents: [document, ...currentWorkspace.documents],
      activeDocumentId: document.id,
    });
    setPlainText("");
    setMobileDocumentsOpen(false);
  };

  const duplicateDocument = () => {
    const currentWorkspace = workspaceRef.current;
    const currentDocument = currentWorkspace.documents.find((document) => document.id === currentWorkspace.activeDocumentId);
    if (!currentDocument) return;
    const copy = createTextEditorDocument(`${currentDocument.title.trim() || "Untitled document"} copy`, currentDocument.content);
    persistWorkspace({
      documents: [copy, ...currentWorkspace.documents],
      activeDocumentId: copy.id,
    });
    setPlainText(editor?.getText() ?? "");
  };

  const deleteDocument = () => {
    const currentWorkspace = workspaceRef.current;
    const remaining = currentWorkspace.documents.filter((document) => document.id !== activeDocument.id);
    const documents = remaining.length > 0 ? remaining : [createTextEditorDocument()];
    const activeDocumentId = currentWorkspace.activeDocumentId === activeDocument.id
      ? documents[0]?.id ?? ""
      : currentWorkspace.activeDocumentId;
    persistWorkspace({ documents, activeDocumentId });
    setPlainText("");
    setDeleteOpen(false);
  };

  const downloadDocument = (format: "html" | "text") => {
    const currentHtml = editor?.getHTML() ?? activeDocument.content;
    const content = format === "html"
      ? `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(activeDocument.title)}</title></head><body>${currentHtml}</body></html>`
      : editor?.getText() ?? plainText;
    const mimeType = format === "html" ? "text/html;charset=utf-8" : "text/plain;charset=utf-8";
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${safeFileName(activeDocument.title)}.${format === "html" ? "html" : "txt"}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const title = activeDocument.title.trim() || "Untitled document";

  return (
    <section className="flex min-h-[calc(100vh-3rem)] min-w-0 flex-col md:flex-row">
      <DocumentSidebar
        documents={workspace.documents}
        activeDocumentId={activeDocument.id}
        onCreate={createDocument}
        onSelect={selectDocument}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="space-y-3 border-b px-3 py-3 sm:px-5">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h1 className="text-lg font-semibold">Text Editor</h1>
                <span className="text-xs text-muted-foreground" aria-live="polite">{saveStatus}</span>
              </div>
              <Input
                value={activeDocument.title}
                onChange={(event) => updateDocument(activeDocument.id, { title: event.target.value })}
                aria-label="Document title"
                className="mt-2 h-9 border-transparent bg-transparent px-2 text-base font-medium shadow-none focus-visible:border-input"
                placeholder="Document title"
              />
            </div>
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
              <Button type="button" size="sm" onClick={createDocument}><Plus /> New</Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" size="icon" variant="outline" aria-label="Document actions"><MoreHorizontal /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{title}</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={duplicateDocument}><Copy /> Duplicate</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => downloadDocument("html")}><FileCode2 /> Export HTML</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => downloadDocument("text")}><FileText /> Download text</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setDeleteOpen(true)}><Trash2 /> Delete document</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:hidden">
            <Select value={activeDocument.id} onValueChange={selectDocument}>
              <SelectTrigger aria-label="Choose document" className="min-w-0 flex-1">
                <SelectValue placeholder="Choose document" />
              </SelectTrigger>
              <SelectContent>
                {workspace.documents.map((document) => (
                  <SelectItem key={document.id} value={document.id}>{document.title.trim() || "Untitled document"}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="button" size="icon" variant="outline" aria-label="Create document" onClick={createDocument}><Plus /></Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button type="button" size="icon" variant="outline" aria-label="Document actions"><MoreHorizontal /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={duplicateDocument}><Copy /> Duplicate</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => downloadDocument("html")}><FileCode2 /> Export HTML</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => downloadDocument("text")}><FileText /> Download text</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setDeleteOpen(true)}><Trash2 /> Delete document</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <RichTextToolbar editor={editor} />

        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
          <div className="mx-auto w-full max-w-4xl">
            <EditorContent editor={editor} className="text-editor-content min-h-[55vh]" />
          </div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 text-xs text-muted-foreground sm:px-6">
          <span>{plainText.length} characters · {wordCount} words</span>
          <span>{workspace.documents.length} {workspace.documents.length === 1 ? "document" : "documents"} · Stored on this device</span>
        </footer>
      </div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this document?</AlertDialogTitle>
            <AlertDialogDescription>This removes “{title}” from this device. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={deleteDocument}>Delete document</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

export default TextEditor;