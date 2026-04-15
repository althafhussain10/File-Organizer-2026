import { Search, FolderPlus, Grid3X3, List, SortAsc, Upload } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ViewMode, SortBy } from '@/types/file';
import { useState, useRef } from 'react';

interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  sortBy: SortBy;
  onSortChange: (s: SortBy) => void;
  onCreateFolder: (name: string) => void;
  onUploadFiles: (files: File[]) => void;
  breadcrumbs: { id: string | null; name: string }[];
  onNavigate: (id: string | null) => void;
}

export default function Toolbar({
  searchQuery, onSearchChange, viewMode, onViewModeChange,
  sortBy, onSortChange, onCreateFolder, onUploadFiles, breadcrumbs, onNavigate,
}: ToolbarProps) {
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [folderName, setFolderName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreate = () => {
    if (folderName.trim()) {
      onCreateFolder(folderName.trim());
      setFolderName('');
      setShowNewFolder(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onUploadFiles(Array.from(files));
      e.target.value = '';
    }
  };

  const sortOptions: { value: SortBy; label: string }[] = [
    { value: 'name', label: 'Name' },
    { value: 'date', label: 'Date' },
    { value: 'size', label: 'Size' },
    { value: 'type', label: 'Type' },
  ];

  return (
    <div className="border-b border-border bg-card px-3 sm:px-4 py-2 sm:py-3 space-y-2">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-sm font-body overflow-x-auto">
        {breadcrumbs.map((crumb, i) => (
          <span key={crumb.id ?? 'root'} className="flex items-center gap-1 shrink-0">
            {i > 0 && <span className="text-muted-foreground">/</span>}
            <button
              onClick={() => onNavigate(crumb.id)}
              className={`hover:text-accent transition-colors ${
                i === breadcrumbs.length - 1 ? 'text-foreground font-medium' : 'text-muted-foreground'
              }`}
            >
              {crumb.name}
            </button>
          </span>
        ))}
      </div>

      {/* Actions row */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[140px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            className="pl-9 h-8 text-sm font-body"
          />
        </div>

        <div className="flex items-center gap-1 flex-wrap">
          {/* Sort dropdown */}
          <div className="flex items-center gap-1">
            <SortAsc className="h-3.5 w-3.5 text-muted-foreground hidden sm:block" />
            <select
              value={sortBy}
              onChange={e => onSortChange(e.target.value as SortBy)}
              className="h-8 text-xs bg-background border border-input rounded-md px-2 font-body text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            >
              {sortOptions.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="w-px h-5 bg-border mx-0.5 hidden sm:block" />

          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => onViewModeChange('grid')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => onViewModeChange('list')}
          >
            <List className="h-4 w-4" />
          </Button>

          <div className="w-px h-5 bg-border mx-0.5 hidden sm:block" />

          {/* Upload button */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1.5"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </Button>

          {showNewFolder ? (
            <div className="flex items-center gap-1">
              <Input
                value={folderName}
                onChange={e => setFolderName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
                placeholder="Folder name"
                className="h-8 w-28 sm:w-36 text-sm"
                autoFocus
              />
              <Button size="sm" className="h-8 text-xs" onClick={handleCreate}>OK</Button>
              <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => setShowNewFolder(false)}>✕</Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => setShowNewFolder(true)}>
              <FolderPlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Folder</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
