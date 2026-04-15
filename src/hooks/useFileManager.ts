import { useState, useCallback } from 'react';
import { FileItem, SortBy } from '@/types/file';

const generateId = () => Math.random().toString(36).substring(2, 15);

const INITIAL_FILES: FileItem[] = [
  { id: '1', name: 'Documents', type: 'folder', parentId: null, createdAt: new Date('2025-01-10'), modifiedAt: new Date('2025-04-01') },
  { id: '2', name: 'Images', type: 'folder', parentId: null, createdAt: new Date('2025-02-15'), modifiedAt: new Date('2025-03-20') },
  { id: '3', name: 'Projects', type: 'folder', parentId: null, createdAt: new Date('2025-01-05'), modifiedAt: new Date('2025-04-10') },
  { id: '4', name: 'report-2025.pdf', type: 'file', mimeType: 'application/pdf', size: 2450000, parentId: '1', createdAt: new Date('2025-03-15'), modifiedAt: new Date('2025-03-15') },
  { id: '5', name: 'meeting-notes.txt', type: 'file', mimeType: 'text/plain', size: 12400, parentId: '1', createdAt: new Date('2025-04-01'), modifiedAt: new Date('2025-04-01') },
  { id: '6', name: 'hero-banner.png', type: 'file', mimeType: 'image/png', size: 3200000, parentId: '2', createdAt: new Date('2025-02-20'), modifiedAt: new Date('2025-02-20') },
  { id: '7', name: 'logo.svg', type: 'file', mimeType: 'image/svg+xml', size: 8500, parentId: '2', createdAt: new Date('2025-03-01'), modifiedAt: new Date('2025-03-01') },
  { id: '8', name: 'readme.md', type: 'file', mimeType: 'text/markdown', size: 4200, parentId: null, createdAt: new Date('2025-01-01'), modifiedAt: new Date('2025-04-12') },
  { id: '9', name: 'config.json', type: 'file', mimeType: 'application/json', size: 1200, parentId: '3', createdAt: new Date('2025-01-05'), modifiedAt: new Date('2025-04-10') },
  { id: '10', name: 'budget.xlsx', type: 'file', mimeType: 'application/vnd.ms-excel', size: 890000, parentId: '1', createdAt: new Date('2025-03-28'), modifiedAt: new Date('2025-03-28') },
];

export function useFileManager() {
  const [files, setFiles] = useState<FileItem[]>(INITIAL_FILES);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  const currentFiles = files.filter(f => f.parentId === currentFolderId);

  const filteredFiles = searchQuery
    ? files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : currentFiles;

  const sortedFiles = [...filteredFiles].sort((a, b) => {
    // Folders first
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    switch (sortBy) {
      case 'name': return a.name.localeCompare(b.name);
      case 'date': return b.modifiedAt.getTime() - a.modifiedAt.getTime();
      case 'size': return (b.size || 0) - (a.size || 0);
      case 'type': return (a.mimeType || '').localeCompare(b.mimeType || '');
      default: return 0;
    }
  });

  const getBreadcrumbs = useCallback(() => {
    const crumbs: { id: string | null; name: string }[] = [{ id: null, name: 'Home' }];
    let folderId = currentFolderId;
    const trail: { id: string; name: string }[] = [];
    while (folderId) {
      const folder = files.find(f => f.id === folderId);
      if (folder) {
        trail.unshift({ id: folder.id, name: folder.name });
        folderId = folder.parentId;
      } else break;
    }
    return [...crumbs, ...trail];
  }, [currentFolderId, files]);

  const createFolder = useCallback((name: string) => {
    const newFolder: FileItem = {
      id: generateId(),
      name,
      type: 'folder',
      parentId: currentFolderId,
      createdAt: new Date(),
      modifiedAt: new Date(),
    };
    setFiles(prev => [...prev, newFolder]);
  }, [currentFolderId]);

  const addFiles = useCallback((newFiles: File[]) => {
    const fileItems: FileItem[] = newFiles.map(f => ({
      id: generateId(),
      name: f.name,
      type: 'file' as const,
      mimeType: f.type,
      size: f.size,
      parentId: currentFolderId,
      createdAt: new Date(),
      modifiedAt: new Date(),
      preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined,
    }));
    setFiles(prev => [...prev, ...fileItems]);
  }, [currentFolderId]);

  const deleteFile = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id && f.parentId !== id));
    if (selectedFileId === id) setSelectedFileId(null);
  }, [selectedFileId]);

  const renameFile = useCallback((id: string, newName: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, name: newName, modifiedAt: new Date() } : f));
  }, []);

  const navigateToFolder = useCallback((folderId: string | null) => {
    setCurrentFolderId(folderId);
    setSelectedFileId(null);
  }, []);

  const selectedFile = files.find(f => f.id === selectedFileId) || null;

  const getFolderCount = useCallback((folderId: string) => {
    return files.filter(f => f.parentId === folderId).length;
  }, [files]);

  const allFolders = files.filter(f => f.type === 'folder');

  const stats = {
    totalFiles: files.filter(f => f.type === 'file').length,
    totalFolders: files.filter(f => f.type === 'folder').length,
    totalSize: files.reduce((acc, f) => acc + (f.size || 0), 0),
  };

  return {
    files: sortedFiles,
    allFolders,
    currentFolderId,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    selectedFile,
    selectedFileId,
    setSelectedFileId,
    getBreadcrumbs,
    createFolder,
    addFiles,
    deleteFile,
    renameFile,
    navigateToFolder,
    getFolderCount,
    stats,
  };
}
