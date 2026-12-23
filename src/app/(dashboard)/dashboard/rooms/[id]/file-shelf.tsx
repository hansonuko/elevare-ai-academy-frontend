"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFiles, useUploadFile } from "@/features/rooms/hooks";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileShelf({ roomId }: { roomId: string }) {
  const { data: files } = useFiles(roomId);
  const uploadFile = useUploadFile(roomId);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    uploadFile.mutate(file, { onError: (err) => toast.error(err.message) });
  }

  return (
    <div className="space-y-4">
      <input ref={inputRef} type="file" className="hidden" onChange={handleFileChange} />
      <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={uploadFile.isPending}>
        <Upload className="size-4" />
        {uploadFile.isPending ? "Uploading…" : "Upload a file"}
      </Button>

      <div className="space-y-1">
        {(!files || files.length === 0) && <p className="text-sm text-muted-foreground">No files shared yet.</p>}
        {files?.map((f) => (
          <a
            key={f.id}
            href={f.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 border-b border-border py-2 text-sm last:border-0 hover:text-primary"
          >
            <span className="flex items-center gap-2 truncate">
              <FileText className="size-4 shrink-0" />
              {f.filename}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(f.size_bytes)}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
