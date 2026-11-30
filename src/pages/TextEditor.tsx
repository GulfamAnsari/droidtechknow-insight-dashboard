import { useCallback, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code2,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const STORAGE_KEY = "text-editor-document-v1";

type SavedDocument = {
  title: string;
  content: string;
};

const readSavedDocument = (): SavedDocument => {
  if (typeof window === "undefined") return { title: "Untitled document", content: "" };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { title: "Untitled document", content: "" };

    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== "object" || parsed === null) {
      return { title: "Untitled document", content: "" };
    }

    const record = parsed as Record<string, unknown>;
    return {
      title: typeof record.title === "string" ? record.title : "Untitled document",
      content: typeof record.content === "string" ? record.content : "",
    };
  } catch {
    return { title: "Untitled document", content: "" };
  }
};

type FormatButtonProps = {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
};

const FormatButton = ({ label, active = false, disabled = false, onClick, children }: FormatButtonProps) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        type="button"
        variant={active ? "secondary" : "ghost"}
        size="icon"
        className="h-9 w-9 shrink-0"
        aria-label={label}
        aria-pressed={active}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClick}
      >
        {children}
      </Button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

const TextEditor = () => {
  const [initialDocument] = useState(readSavedDocument);
  const [title, setTitle] = useState(initialDocument.title);
  const [saveStatus, setSaveStatus] = useState("Saved locally");
  const titleRef = useRef(initialDocument.title);

  const persistDocument = useCallback((nextTitle: string, content: string) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ title: nextTitle, content, updatedAt: new Date().toISOString() }),
      );
      setSaveStatus("Saved locally");
    } catch {
      setSaveStatus("Could not save locally");
    }
  }, []);

  const editor = useEditor({
    extensions: [StarterKit],
    content: initialDocument.content,
    onUpdate: ({ editor: currentEditor }) => {
      persistDocument(titleRef.current, currentEditor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose prose-neutral dark:prose-invert min-h-[55vh] max-w-none focus:outline-none prose-headings:font-semibold prose-p:leading-relaxed",
      },
    },
  });

  const updateTitle = (nextTitle: string) => {
    titleRef.current = nextTitle;
    setTitle(nextTitle);
    persistDocument(nextTitle, editor?.getHTML() ?? initialDocument.content);
  };

  const text = editor?.getText() ?? "";
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <section className="flex min-h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold">Text Editor</h1>
          <p className="text-xs text-muted-foreground" aria-live="polite">{saveStatus}</p>
        </div>
        <Input
          value={title}
          onChange={(event) => updateTitle(event.target.value)}
          aria-label="Document title"
          className="h-9 w-full max-w-xs"
          placeholder="Document title"
        />
      </header>

      <div className="flex flex-wrap items-center gap-1 border-b px-3 py-2 sm:px-5" aria-label="Text formatting">
        {editor && (
          <>
            <FormatButton label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold /></FormatButton>
            <FormatButton label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic /></FormatButton>
            <FormatButton label="Strikethrough" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()}><Strikethrough /></FormatButton>
            <span className="mx-1 h-6 border-l" aria-hidden="true" />
            <FormatButton label="Heading 1" active={editor.isActive("heading", { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}><Heading1 /></FormatButton>
            <FormatButton label="Heading 2" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 /></FormatButton>
            <FormatButton label="Bulleted list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}><List /></FormatButton>
            <FormatButton label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered /></FormatButton>
            <FormatButton label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote /></FormatButton>
            <FormatButton label="Code block" active={editor.isActive("codeBlock")} onClick={() => editor.chain().focus().toggleCodeBlock().run()}><Code2 /></FormatButton>
            <span className="mx-1 h-6 border-l" aria-hidden="true" />
            <FormatButton label="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}><Undo2 /></FormatButton>
            <FormatButton label="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}><Redo2 /></FormatButton>
          </>
        )}
      </div>

      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto w-full max-w-4xl">
          <EditorContent editor={editor} className="min-h-[55vh]" />
        </div>
      </main>

      <footer className="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground sm:px-6">
        <span>{text.length} characters · {words} words</span>
        <span>Stored on this device</span>
      </footer>
    </section>
  );
};

export default TextEditor;