import React, { useState } from 'react';
import { Language } from '../types';

interface AddFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, language: Language) => void;
  existingFileNames: string[];
}

const languageDisplayNames: Record<Language, string> = {
    [Language.JavaScript]: 'JavaScript',
    [Language.Python]: 'Python',
    [Language.HTML]: 'HTML',
    [Language.CSS]: 'CSS',
    [Language.Cpp]: 'C++',
};

const AddFileModal: React.FC<AddFileModalProps> = ({ isOpen, onClose, onCreate, existingFileNames }) => {
  const [name, setName] = useState('');
  const [language, setLanguage] = useState<Language>(Language.JavaScript);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleCreate = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('File name cannot be empty.');
      return;
    }
    // Use a regex to ensure there's a valid extension (a dot followed by at least one character)
    const extensionRegex = /\..+$/;
    if (!extensionRegex.test(trimmedName)) {
      setError('Please include a valid file extension (e.g., .js).');
      return;
    }
    if (existingFileNames.some(fn => fn.toLowerCase() === trimmedName.toLowerCase())) {
        setError('A file with this name already exists.');
        return;
    }

    setError('');
    onCreate(trimmedName, language);
    setName('');
    setLanguage(Language.JavaScript);
  };

  const handleClose = () => {
    setName('');
    setLanguage(Language.JavaScript);
    setError('');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCreate();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={handleClose}>
      <div className="bg-light-surface dark:bg-dark-surface rounded-lg shadow-xl p-6 w-full max-w-md m-4 text-light-text dark:text-dark-text animate-fade-in-up" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-4 text-light-primary dark:text-dark-primary">Create New File</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fileName" className="block text-sm font-medium mb-1">File Name</label>
            <input
              id="fileName"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., app.js"
              className="w-full px-3 py-2 text-sm rounded-md bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>
          <div>
            <label htmlFor="language" className="block text-sm font-medium mb-1">Language</label>
            <div className="relative">
                <select
                id="language"
                value={language}
                onChange={e => setLanguage(e.target.value as Language)}
                className="w-full px-3 py-2 text-sm rounded-md bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary appearance-none"
                >
                {Object.values(Language).map(lang => (
                    <option key={lang} value={lang}>
                    {languageDisplayNames[lang]}
                    </option>
                ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
            </div>
          </div>
          {error && <p className="text-red-500 text-sm text-center pt-1">{error}</p>}
        
            <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-semibold rounded-md bg-light-panel dark:bg-dark-panel hover:opacity-90 transition-opacity">
                Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold rounded-md bg-light-primary dark:bg-dark-primary text-white hover:opacity-90 transition-opacity">
                Create File
            </button>
            </div>
        </form>
      </div>
      <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default AddFileModal;