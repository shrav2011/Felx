import React from 'react';
import { Project, Language } from '../types';
import { JSIcon, PythonIcon, HTMLIcon, CSSIcon, CppIcon, FileIcon, PlusIcon } from './icons';

interface FileExplorerProps {
  project: Project;
  activeFileId: string | null;
  onSelectFile: (id: string) => void;
  onAddFile: () => void;
}

const getIcon = (lang: Language) => {
    const props = { className: "w-5 h-5 mr-3 flex-shrink-0" };
    switch (lang) {
        case Language.JavaScript: return <JSIcon {...props} />;
        case Language.Python: return <PythonIcon {...props} />;
        case Language.HTML: return <HTMLIcon {...props} />;
        case Language.CSS: return <CSSIcon {...props} />;
        case Language.Cpp: return <CppIcon {...props} />;
        default: return <FileIcon {...props} />;
    }
};

const FileExplorer: React.FC<FileExplorerProps> = ({ project, activeFileId, onSelectFile, onAddFile }) => {
  return (
    <div className="h-full bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
      <div className="flex items-center justify-between p-4 border-b border-light-border dark:border-dark-border">
        <h2 className="text-sm font-bold">{project.name}</h2>
        <button 
          onClick={onAddFile}
          className="p-1 rounded-md hover:bg-light-panel dark:hover:bg-dark-panel transition-colors"
          aria-label="Add new file"
          title="Add new file"
        >
          <PlusIcon className="w-4 h-4" />
        </button>
      </div>
      <ul>
        {project.files.map(file => (
          <li key={file.id}>
            <button
              onClick={() => onSelectFile(file.id)}
              className={`w-full text-left flex items-center px-4 py-2 text-sm ${
                activeFileId === file.id
                  ? 'bg-light-primary/20 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary'
                  : 'hover:bg-light-panel/50 dark:hover:bg-dark-panel/50'
              }`}
            >
              {getIcon(file.language)}
              <span className="truncate">{file.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FileExplorer;