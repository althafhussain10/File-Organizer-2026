import { FileItem, ViewMode } from '@/types/file';
import { Folder, FileText, Image, FileCode, FileSpreadsheet, File, Trash2, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';

interface FileGridProps {
  files: FileItem[];
  viewMode: ViewMode;
  selectedFileId: string | null;
  onSelect: (id: string) => void;
  onNavigate: (id: string | null) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDropFiles: (files: File[]) => void;
  getFolderCount: (id: string) => number;
}

function getFileIcon(file: FileItem, size: 'sm' | 'md' = 'md') {
  const cls = size === 'sm' ? 'h-5 w-5' : 'h-8 w-8';
  if (file.type === 'folder') return <Folder className={`${cls} text-accent`} />;
  const mime = file.mimeType || '';
  if (mime.startsWith('image/')) return <Image className={`${cls} text-success`} />;
  if (mime.includes('pdf')) return <FileText className={`${cls} text-destructive`} />;
  if (mime.includes('spreadsheet') || mime.includes('excel')) return <FileSpreadsheet className={`${cls} text-success`} />;
  if (mime.includes('json') || mime.includes('javascript') || mime.includes('markdown')) return <FileCode className={`${cls} text-warning`} />;
  return <File className={`${cls} text-muted-foreground`} />;
}

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export default function FileGrid({
  files, viewMode, selectedFileId, onSelect, onNavigate, onDelete, onRename, onDropFiles, getFolderCount,
}: FileGridProps) {
  const [dragOver, setDragOver] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => setDragOver(false), []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length) onDropFiles(droppedFiles);
  }, [onDropFiles]);

  const startRename = (file: FileItem) => {
    setRenamingId(file.id);
    setRenameValue(file.name);
  };

  const commitRename = () => {
    if (renamingId && renameValue.trim()) {
      onRename(renamingId, renameValue.trim());
    }
    setRenamingId(null);
  };

  if (files.length === 0 && !dragOver) {
    return (
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="flex-1 flex items-center justify-center p-8"
      >
        <div className="text-center space-y-3">
          <Folder className="h-16 w-16 text-muted-foreground/30 mx-auto" />
          <p className="text-muted-foreground font-body text-sm">No files here yet</p>
          <p className="text-muted-foreground/60 font-body text-xs">Drag & drop or use the Upload button</p>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex-1 p-3 sm:p-4 overflow-y-auto transition-colors",
        dragOver && "dropzone-active rounded-lg m-2"
      )}
    >
      {dragOver && (
        <div className="flex items-center justify-center h-full">
          <div className="text-center space-y-2 animate-fade-in">
            <div className="h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
              <Folder className="h-8 w-8 text-accent" />
            </div>
            <p className="text-accent font-heading text-sm font-semibold">Drop files here</p>
          </div>
        </div>
      )}

      {!dragOver && viewMode === 'grid' && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2 sm:gap-3">
          {files.map(file => (
            <div
              key={file.id}
              onClick={() => onSelect(file.id)}
              onDoubleClick={() => file.type === 'folder' && onNavigate(file.id)}
              className={cn(
                "group relative flex flex-col items-center gap-1.5 sm:gap-2 p-2.5 sm:p-4 rounded-lg border cursor-pointer file-card-hover animate-fade-in",
                selectedFileId === file.id
                  ? "border-accent bg-accent/5 shadow-elevated"
                  : "border-transparent hover:border-border hover:bg-muted/50"
              )}
            >
              <div className="absolute top-1 right-1 sm:top-2 sm:right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
                <button onClick={e => { e.stopPropagation(); startRename(file); }} className="p-1 rounded hover:bg-muted">
                  <Pencil className="h-3 w-3 text-muted-foreground" />
                </button>
                <button onClick={e => { e.stopPropagation(); onDelete(file.id); }} className="p-1 rounded hover:bg-destructive/10">
                  <Trash2 className="h-3 w-3 text-destructive" />
                </button>
              </div>
              {getFileIcon(file)}
              {renamingId === file.id ? (
                <Input
                  value={renameValue}
                  onChange={e => setRenameValue(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={e => e.key === 'Enter' && commitRename()}
                  className="h-6 text-xs text-center w-full"
                  autoFocus
                  onClick={e => e.stopPropagation()}
                />
              ) : (
                <span className="text-[11px] sm:text-xs font-body text-foreground text-center truncate w-full">{file.name}</span>
              )}
              <span className="text-[10px] text-muted-foreground font-body">
                {file.type === 'folder' ? `${getFolderCount(file.id)} items` : formatBytes(file.size || 0)}
              </span>
            </div>
          ))}
        </div>
      )}

      {!dragOver && viewMode === 'list' && (
        <div className="space-y-0.5">
          <div className="hidden sm:grid grid-cols-[1fr_80px_100px_60px] gap-2 px-3 py-1.5 text-[10px] font-heading uppercase tracking-widest text-muted-foreground">
            <span>Name</span><span>Size</span><span>Modified</span><span></span>
          </div>
          {files.map(file => (
            <div
              key={file.id}
              onClick={() => onSelect(file.id)}
              onDoubleClick={() => file.type === 'folder' && onNavigate(file.id)}
              className={cn(
                "group flex sm:grid sm:grid-cols-[1fr_80px_100px_60px] gap-2 items-center px-3 py-2 rounded-md cursor-pointer transition-colors animate-fade-in",
                selectedFileId === file.id
                  ? "bg-accent/10 border border-accent/20"
                  : "hover:bg-muted/50"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className="shrink-0">{getFileIcon(file, 'sm')}</span>
                {renamingId === file.id ? (
                  <Input
                    value={renameValue}
                    onChange={e => setRenameValue(e.target.value)}
                    onBlur={commitRename}
                    onKeyDown={e => e.key === 'Enter' && commitRename()}
                    className="h-6 text-xs"
                    autoFocus
                    onClick={e => e.stopPropagation()}
                  />
                ) : (
                  <span className="text-sm font-body truncate">{file.name}</span>
                )}
              </div>
              <span className="text-xs text-muted-foreground font-body hidden sm:block">
                {file.type === 'folder' ? `${getFolderCount(file.id)} items` : formatBytes(file.size || 0)}
              </span>
              <span className="text-xs text-muted-foreground font-body hidden sm:block">
                {file.modifiedAt.toLocaleDateString()}
              </span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end shrink-0">
                <button onClick={e => { e.stopPropagation(); startRename(file); }} className="p-1 rounded hover:bg-muted">
                  <Pencil className="h-3 w-3 text-muted-foreground" />
                </button>
                <button onClick={e => { e.stopPropagation(); onDelete(file.id); }} className="p-1 rounded hover:bg-destructive/10">
                  <Trash2 className="h-3 w-3 text-destructive" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
