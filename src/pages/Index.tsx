import { useState, useRef } from 'react';
import { useFileManager } from '@/hooks/useFileManager';
import AppSidebar from '@/components/Sidebar';
import Toolbar from '@/components/Toolbar';
import FileGrid from '@/components/FileGrid';
import FilePreview from '@/components/FilePreview';
import { ViewMode } from '@/types/file';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function Index() {
  const fm = useFileManager();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNavigate = (id: string | null) => {
    fm.navigateToFolder(id);
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 md:relative md:translate-x-0 md:z-auto",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <AppSidebar
          folders={fm.allFolders}
          currentFolderId={fm.currentFolderId}
          onNavigate={handleNavigate}
          stats={fm.stats}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <div className="flex items-center gap-2 px-3 py-2 border-b border-border md:hidden bg-card">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="font-heading text-sm font-bold tracking-tight">File Organizer</h1>
        </div>

        <Toolbar
          searchQuery={fm.searchQuery}
          onSearchChange={fm.setSearchQuery}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          sortBy={fm.sortBy}
          onSortChange={fm.setSortBy}
          onCreateFolder={fm.createFolder}
          onUploadFiles={fm.addFiles}
          breadcrumbs={fm.getBreadcrumbs()}
          onNavigate={fm.navigateToFolder}
        />

        <div className="flex flex-1 min-h-0">
          <FileGrid
            files={fm.files}
            viewMode={viewMode}
            selectedFileId={fm.selectedFileId}
            onSelect={fm.setSelectedFileId}
            onNavigate={fm.navigateToFolder}
            onDelete={fm.deleteFile}
            onRename={fm.renameFile}
            onDropFiles={fm.addFiles}
            getFolderCount={fm.getFolderCount}
          />

          {fm.selectedFile && fm.selectedFile.type === 'file' && (
            <FilePreview
              file={fm.selectedFile}
              onClose={() => fm.setSelectedFileId(null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
