import { useState, type FormEvent, type ReactNode } from "react";
import type { Editor } from "@tiptap/core";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  Rows3,
  Strikethrough,
  Table2,
  Trash2,
  Underline as UnderlineIcon,
  Undo2,
  Columns3,
  Eraser,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type ToolButtonProps = {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

const ToolButton = ({ label, active = false, disabled = false, onClick, children }: ToolButtonProps) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        type="button"
        size="icon"
        variant={active ? "secondary" : "ghost"}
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

const normalizeUrl = (value: string, allowMail = false): string | undefined => {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const withProtocol = /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    const allowedProtocols = allowMail ? ["http:", "https:", "mailto:"] : ["http:", "https:"];
    return allowedProtocols.includes(parsed.protocol) ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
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

const RichTextToolbar = ({ editor }: { editor: Editor | null }) => {
  const [linkOpen, setLinkOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [dialogError, setDialogError] = useState("");

  if (!editor) return null;

  const openLinkDialog = () => {
    setLinkUrl(editor.getAttributes("link").href ?? "");
    setLinkText("");
    setDialogError("");
    setLinkOpen(true);
  };

  const applyLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const href = normalizeUrl(linkUrl, true);
    if (!href) {
      setDialogError("Enter a valid web or email link.");
      return;
    }

    const selection = editor.state.selection;
    if (selection.empty && linkText.trim()) {
      const safeHref = escapeHtml(href);
      const safeText = escapeHtml(linkText.trim());
      editor.chain().focus().insertContent(`<a href="${safeHref}">${safeText}</a>`).run();
    } else {
      editor.chain().focus().setLink({ href }).run();
    }
    setLinkOpen(false);
  };

  const applyImage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const src = normalizeUrl(imageUrl);
    if (!src) {
      setDialogError("Enter a valid image URL beginning with http or https.");
      return;
    }
    editor.chain().focus().setImage({ src, alt: imageAlt.trim() }).run();
    setImageOpen(false);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-1 border-b px-3 py-2 sm:px-5" aria-label="Text formatting">
        <ToolButton label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold /></ToolButton>
        <ToolButton label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic /></ToolButton>
        <ToolButton label="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}><UnderlineIcon /></ToolButton>
        <ToolButton label="Strikethrough" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()}><Strikethrough /></ToolButton>
        <ToolButton label="Highlight" active={editor.isActive("highlight")} onClick={() => editor.chain().focus().toggleHighlight().run()}><Highlighter /></ToolButton>
        <span className="mx-1 h-6 border-l border-border" aria-hidden="true" />
        <ToolButton label="Paragraph" active={editor.isActive("paragraph")} onClick={() => editor.chain().focus().setParagraph().run()}><Pilcrow /></ToolButton>
        <ToolButton label="Heading 1" active={editor.isActive("heading", { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}><Heading1 /></ToolButton>
        <ToolButton label="Heading 2" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 /></ToolButton>
        <ToolButton label="Heading 3" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 /></ToolButton>
        <span className="mx-1 h-6 border-l border-border" aria-hidden="true" />
        <ToolButton label="Bulleted list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}><List /></ToolButton>
        <ToolButton label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered /></ToolButton>
        <ToolButton label="Checklist" active={editor.isActive("taskList")} onClick={() => editor.chain().focus().toggleTaskList().run()}><ListTodo /></ToolButton>
        <ToolButton label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote /></ToolButton>
        <ToolButton label="Code block" active={editor.isActive("codeBlock")} onClick={() => editor.chain().focus().toggleCodeBlock().run()}><Code2 /></ToolButton>
        <ToolButton label="Horizontal divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus /></ToolButton>
        <span className="mx-1 h-6 border-l border-border" aria-hidden="true" />
        <ToolButton label="Align left" active={editor.isActive({ textAlign: "left" })} onClick={() => editor.chain().focus().setTextAlign("left").run()}><AlignLeft /></ToolButton>
        <ToolButton label="Align center" active={editor.isActive({ textAlign: "center" })} onClick={() => editor.chain().focus().setTextAlign("center").run()}><AlignCenter /></ToolButton>
        <ToolButton label="Align right" active={editor.isActive({ textAlign: "right" })} onClick={() => editor.chain().focus().setTextAlign("right").run()}><AlignRight /></ToolButton>
        <ToolButton label="Justify" active={editor.isActive({ textAlign: "justify" })} onClick={() => editor.chain().focus().setTextAlign("justify").run()}><AlignJustify /></ToolButton>
        <span className="mx-1 h-6 border-l border-border" aria-hidden="true" />
        <ToolButton label="Insert or edit link" active={editor.isActive("link")} onClick={openLinkDialog}><Link2 /></ToolButton>
        <ToolButton label="Insert image by URL" onClick={() => { setImageUrl(""); setImageAlt(""); setDialogError(""); setImageOpen(true); }}><ImagePlus /></ToolButton>
        <ToolButton label="Insert 3 × 3 table" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table2 /></ToolButton>
        <ToolButton label="Add table row" disabled={!editor.can().addRowAfter()} onClick={() => editor.chain().focus().addRowAfter().run()}><Rows3 /></ToolButton>
        <ToolButton label="Add table column" disabled={!editor.can().addColumnAfter()} onClick={() => editor.chain().focus().addColumnAfter().run()}><Columns3 /></ToolButton>
        <ToolButton label="Delete table" disabled={!editor.can().deleteTable()} onClick={() => editor.chain().focus().deleteTable().run()}><Trash2 /></ToolButton>
        <span className="mx-1 h-6 border-l border-border" aria-hidden="true" />
        <ToolButton label="Remove formatting" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}><Eraser /></ToolButton>
        <ToolButton label="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}><Undo2 /></ToolButton>
        <ToolButton label="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}><Redo2 /></ToolButton>
      </div>

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Insert or edit link</DialogTitle>
            <DialogDescription>Select text before opening this dialog, or provide link text to insert a new link.</DialogDescription>
          </DialogHeader>
          <form onSubmit={applyLink} className="space-y-3">
            <Input autoFocus value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="https://example.com" aria-label="Link address" />
            <Input value={linkText} onChange={(event) => setLinkText(event.target.value)} placeholder="Link text (optional)" aria-label="Link text" />
            {dialogError && <p className="text-sm text-destructive" role="alert">{dialogError}</p>}
            <DialogFooter>
              {editor.isActive("link") && (
                <Button type="button" variant="outline" onClick={() => { editor.chain().focus().unsetLink().run(); setLinkOpen(false); }}>
                  Remove link
                </Button>
              )}
              <Button type="submit">Apply link</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={imageOpen} onOpenChange={setImageOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Insert image</DialogTitle>
            <DialogDescription>Add an image from a public web address.</DialogDescription>
          </DialogHeader>
          <form onSubmit={applyImage} className="space-y-3">
            <Input autoFocus value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="https://example.com/image.jpg" aria-label="Image address" />
            <Input value={imageAlt} onChange={(event) => setImageAlt(event.target.value)} placeholder="Alternative text" aria-label="Image alternative text" />
            {dialogError && <p className="text-sm text-destructive" role="alert">{dialogError}</p>}
            <DialogFooter><Button type="submit">Insert image</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default RichTextToolbar;