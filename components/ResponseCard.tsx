'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useWhisperTranscription } from '@/hooks/useWhisperTranscription';
import { Copy, Edit, Mic, RefreshCcw, Save, Square, Trash2, Undo2, X } from 'lucide-react';

interface ResponseCardProps {
  response: {
    id: string;
    content: string;
  };
  onDelete: (id: string) => void;
  onUpdate: (id: string, content: string) => void;
  onReiterate?: (id: string, content: string) => Promise<string | undefined>;
  isReiterating?: boolean;
}

export function ResponseCard({
  response,
  onDelete,
  onUpdate,
  onReiterate,
  isReiterating = false,
}: ResponseCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(response.content);
  const lastSaved = response.content;
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const nextSelectionRef = useRef<{ start: number; end: number } | null>(null);

  const { isRecording, isProcessing, startRecording, stopRecording } = useWhisperTranscription({
    onTranscription: (text) => {
      if (!text.trim()) return;
      const textarea = textareaRef.current;
      if (!textarea) {
        setDraft((prev) => `${prev}${text}`);
        return;
      }
      const start = textarea.selectionStart ?? draft.length;
      const end = textarea.selectionEnd ?? draft.length;
      nextSelectionRef.current = {
        start: start + text.length,
        end: start + text.length,
      };
      setDraft((prev) => `${prev.slice(0, start)}${text}${prev.slice(end)}`);
    },
  });

  const handleSave = () => {
    if (!draft.trim()) return;
    onUpdate(response.id, draft.trim());
    setIsEditing(false);
  };

  const handleReiterate = async () => {
    if (!draft.trim() || !onReiterate) return;
    const updated = await onReiterate(response.id, draft.trim());
    if (updated) {
      setDraft(updated);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(response.content);
      setCopied(true);
      if (copyTimeoutRef.current) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore copy errors silently
    }
  };

  const handleCancel = () => {
    setDraft(response.content);
    setIsEditing(false);
  };

  const handleEdit = () => {
    setDraft(response.content);
    setIsEditing(true);
  };

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!nextSelectionRef.current || !textareaRef.current) return;
    const { start, end } = nextSelectionRef.current;
    requestAnimationFrame(() => {
      if (!textareaRef.current) return;
      textareaRef.current.selectionStart = start;
      textareaRef.current.selectionEnd = end;
      textareaRef.current.focus();
    });
    nextSelectionRef.current = null;
  }, [draft]);

  return (
    <div className="group flex border rounded-md overflow-hidden bg-background hover:bg-muted/30 transition-colors">
      <div className="flex-1 p-4 whitespace-pre-wrap">
        {isEditing ? (
          <>
            <Textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="min-h-[100px] mb-2"
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  handleCancel();
                } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  handleSave();
                }
              }}
            />
            <div className="flex gap-2 justify-end flex-wrap">
              <Button variant="outline" size="sm" onClick={handleCancel} className="gap-2">
                <X className="h-4 w-4" />
                Cancel
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDraft(lastSaved)}
                disabled={draft === lastSaved}
                className="gap-2"
              >
                <Undo2 className="h-4 w-4" />
                Revert
              </Button>
              <Button
                size="sm"
                variant={isRecording ? 'destructive' : 'outline'}
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isProcessing}
                className="gap-2"
              >
                {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {isRecording ? 'Stop' : isProcessing ? 'Processing...' : 'Voice'}
              </Button>
              <Button size="sm" onClick={handleSave} disabled={!draft.trim()} className="gap-2">
                <Save className="h-4 w-4" />
                Save
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleReiterate}
                disabled={!draft.trim() || isReiterating}
                className="gap-2"
              >
                <RefreshCcw className="h-4 w-4" />
                Reiterate
              </Button>
            </div>
          </>
        ) : (
          response.content
        )}
      </div>
      {!isEditing && (
        <div className="flex flex-col gap-2 border-l bg-muted/20 p-2 items-center w-16 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={handleCopy}
            title={copied ? 'Copied!' : 'Copy'}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={handleEdit}
            disabled={copied}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => onDelete(response.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}


