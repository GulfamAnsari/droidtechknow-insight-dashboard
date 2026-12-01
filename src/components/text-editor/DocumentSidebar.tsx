import { useMemo, useState } from "react";
import { FileText, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TextEditorDocument } from "@/utils/textEditorStorage";

type DocumentSidebarProps = {
  documents: TextEditorDocument[];
  activeDocumentId: string;
  onCreate: () => void;
  onSelect: (id: string) => void;
};

const DocumentSidebar = ({ documents, activeDocumentId, onCreate, onSelect }: DocumentSidebarProps) => {
  const [query, setQuery] = useState("");
  const filteredDocuments = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return documents;
    return documents.filter((document) => {
      const plainContent = document.content.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").toLowerCase();
      return document.title.toLowerCase().includes(search) || plainContent.includes(search);
    });
  }, [documents, query]);

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r bg-muted/20 md:flex">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="text-sm font-semibold">Documents</h2>
        <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label="Create document" onClick={onCreate}>
          <Plus />
        </Button>
      </div>
      <div className="relative px-3 py-3">
        <Search className="pointer-events-none absolute left-6 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search documents"
          placeholder="Search documents"
          className="h-9 pl-9"
        />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-2 pb-3" aria-label="Saved documents">
        {filteredDocuments.map((document) => (
          <Button
            key={document.id}
            type="button"
            variant={document.id === activeDocumentId ? "secondary" : "ghost"}
            className="h-auto w-full justify-start gap-2 px-3 py-2 text-left"
            aria-current={document.id === activeDocumentId ? "page" : undefined}
            onClick={() => onSelect(document.id)}
          >
            <FileText className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm">{document.title.trim() || "Untitled document"}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {new Date(document.updatedAt).toLocaleDateString()}
              </span>
            </span>
          </Button>
        ))}
        {filteredDocuments.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">No documents found</p>
        )}
      </nav>
      <div className="border-t p-3">
        <Button type="button" variant="outline" className="w-full justify-start" onClick={onCreate}>
          <Plus /> New document
        </Button>
      </div>
    </aside>
  );
};

export default DocumentSidebar;