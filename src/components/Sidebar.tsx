import { Folder, Home, FileText, Image, Settings, HardDrive } from 'lucide-react';
import { FileItem } from '@/types/file';
import { cn } from '@/lib/utils';

interface SidebarProps {
  folders: FileItem[];
  currentFolderId: string | null;
  onNavigate: (id: string | null) => void;
  stats: { totalFiles: number; totalFolders: number; totalSize: number };
}

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export default function AppSidebar({ folders, currentFolderId, onNavigate, stats }: SidebarProps) {
  const rootFolders = folders.filter(f => f.parentId === null);

  return (
    <aside className="w-60 bg-sidebar border-r border-sidebar-border flex flex-col h-full">
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <HardDrive className="h-5 w-5 text-sidebar-primary" />
          <h1 className="font-heading text-sm font-bold text-sidebar-accent-foreground tracking-tight">
            File Organizer
          </h1>
        </div>
        <p className="text-xs text-sidebar-foreground mt-1 font-body">
          by Mohamed Althaf Hussain
        </p>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <button
          onClick={() => onNavigate(null)}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-body transition-colors",
            currentFolderId === null
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          )}
        >
          <Home className="h-4 w-4" />
          All Files
        </button>

        <div className="pt-3 pb-1 px-3">
          <span className="text-[10px] font-heading uppercase tracking-widest text-sidebar-foreground/50">
            Folders
          </span>
        </div>

        {rootFolders.map(folder => (
          <button
            key={folder.id}
            onClick={() => onNavigate(folder.id)}
            className={cn(
              "w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-body transition-colors",
              currentFolderId === folder.id
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
          >
            <Folder className="h-4 w-4" />
            {folder.name}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-2">
        <div className="flex items-center justify-between text-xs text-sidebar-foreground">
          <span className="flex items-center gap-1.5"><FileText className="h-3 w-3" />{stats.totalFiles} files</span>
          <span className="flex items-center gap-1.5"><Folder className="h-3 w-3" />{stats.totalFolders} folders</span>
        </div>
        <div className="text-xs text-sidebar-foreground/60">
          {formatBytes(stats.totalSize)} total
        </div>
      </div>
    </aside>
  );
}
