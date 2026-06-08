"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, NotebookPen, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  clientListUserNotes,
  clientCreateUserNote,
  clientDeleteUserNote,
  type UserNote,
} from "@/app/_lib/api/client-fetch";

interface NotesSectionProps {
  initialNotes: UserNote[];
}

export function NotesSection({ initialNotes }: NotesSectionProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleCreate = () => {
    if (!title.trim() || !content.trim() || isPending) return;

    startTransition(async () => {
      const result = await clientCreateUserNote({ title: title.trim(), content: content.trim() });
      if (result.status === 201) {
        setNotes((prev) => [result.data, ...prev]);
        setTitle("");
        setContent("");
        setIsFormOpen(false);
      }
    });
  };

  const handleDelete = (noteId: string) => {
    startTransition(async () => {
      await clientDeleteUserNote(noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      if (expandedId === noteId) setExpandedId(null);
    });
  };

  const toggleExpand = (noteId: string) => {
    setExpandedId((prev) => (prev === noteId ? null : noteId));
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <NotebookPen className="size-4 text-foreground" />
          <h2 className="font-heading text-lg font-semibold text-foreground">Anotações</h2>
        </div>
        <Button
          size="sm"
          variant={isFormOpen ? "outline" : "default"}
          onClick={() => {
            setIsFormOpen((prev) => !prev);
            setTitle("");
            setContent("");
          }}
          className="gap-1.5"
        >
          {isFormOpen ? (
            <>
              <X className="size-3.5" />
              Cancelar
            </>
          ) : (
            <>
              <Plus className="size-3.5" />
              Nova nota
            </>
          )}
        </Button>
      </div>

      {isFormOpen && (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
          <input
            type="text"
            placeholder="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-border bg-secondary px-4 py-3 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          <textarea
            placeholder="Conteúdo da anotação..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="resize-none rounded-xl border border-border bg-secondary px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          <Button
            onClick={handleCreate}
            disabled={!title.trim() || !content.trim() || isPending}
            className="w-full"
          >
            {isPending ? "Salvando..." : "Salvar anotação"}
          </Button>
        </div>
      )}

      {notes.length === 0 && !isFormOpen && (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border py-8">
          <NotebookPen className="size-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">Nenhuma anotação ainda</p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {notes.map((note) => {
          const isExpanded = expandedId === note.id;
          return (
            <div
              key={note.id}
              className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden"
            >
              <button
                onClick={() => toggleExpand(note.id)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <span className="font-heading text-sm font-semibold text-foreground line-clamp-1 flex-1 pr-2">
                  {note.title}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {isExpanded ? (
                    <ChevronUp className="size-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-4 text-muted-foreground" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-border px-4 py-3 flex flex-col gap-3">
                  <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                    {note.content}
                  </p>
                  <button
                    onClick={() => handleDelete(note.id)}
                    disabled={isPending}
                    className={cn(
                      "flex items-center gap-1.5 self-end text-xs text-destructive hover:text-destructive/80 transition-colors",
                      isPending && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <Trash2 className="size-3.5" />
                    Excluir
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
