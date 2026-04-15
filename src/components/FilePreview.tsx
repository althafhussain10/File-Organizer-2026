import { FileItem } from '@/types/file';
import { X, FileText, Image, FileCode, FileSpreadsheet, File, Download, Calendar, HardDrive } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FilePreviewProps {
  file: FileItem;
  onClose: () => void;
}

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getFileIcon(file: FileItem) {
  const mime = file.mimeType || '';
  if (mime.startsWith('image/')) return <Image className="h-12 w-12 text-success" />;
  if (mime.includes('pdf')) return <FileText className="h-12 w-12 text-destructive" />;
  if (mime.includes('spreadsheet') || mime.includes('excel')) return <FileSpreadsheet className="h-12 w-12 text-success" />;
  if (mime.includes('json') || mime.includes('javascript') || mime.includes('markdown')) return <FileCode className="h-12 w-12 text-warning" />;
  return <File className="h-12 w-12 text-muted-foreground" />;
}

function getFileExtension(name: string) {
  const parts = name.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : 'FILE';
}

export default function FilePreview({ file, onClose }: FilePreviewProps) {
  const isImage = file.mimeType?.startsWith('image/') && file.preview;

  return (
    <div className="w-72 border-l border-border bg-card flex flex-col h-full animate-slide-in">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground">Preview</h3>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {/* Preview area */}
        <div className="aspect-square rounded-lg bg-muted/50 flex items-center justify-center border border-border">
          {isImage ? (
            <img src={file.preview} alt={file.name} className="w-full h-full object-cover rounded-lg" />
          ) : (
            <div className="text-center space-y-2">
              {getFileIcon(file)}
              <span className="text-xs font-heading text-muted-foreground">.{getFileExtension(file.name)}</span>
            </div>
          )}
        </div>

        {/* File info */}
        <div className="space-y-3">
          <h4 className="text-sm font-body font-medium text-foreground break-words">{file.name}</h4>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
              <HardDrive className="h-3.5 w-3.5" />
              <span>{formatBytes(file.size || 0)}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
              <Calendar className="h-3.5 w-3.5" />
              <span>Modified {file.modifiedAt.toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
              <Calendar className="h-3.5 w-3.5" />
              <span>Created {file.createdAt.toLocaleDateString()}</span>
            </div>
          </div>

          {file.mimeType && (
            <div className="bg-muted rounded-md px-2.5 py-1.5 inline-block">
              <span className="text-[10px] font-heading uppercase tracking-wider text-muted-foreground">
                {file.mimeType}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
