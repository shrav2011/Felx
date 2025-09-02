
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Project, FileData, Language, Theme, Commit } from './types';
import Editor from './components/Editor';
import AiAssistant from './components/AiAssistant';
import ShareModal from './components/ShareModal';
import FileExplorer from './components/FileExplorer';
import AddFilAddFileModaleModal from './components/AddFileModal';
import { SunIcon, MoonIcon, PlayIcon, ShareIcon } from './components/icons';
import ActActivityBarivityBar from './components/ActivityBar';
import SourceControlPanel from './components/SourceControlPanel';

const initialProject: Project = {
  id: 'proj-1',
  name: 'My Web App',
  files: [
    { id: 'file-1', name: 'index.html', language: Language.HTML, content: `<!DOCTYPE html>\n<html>\n  <head>\n    <title>Flex App</title>\n    <link rel="stylesheet" href="style.css">\n  </head>\n  <body>\n    <h1>Hello, Flex!</h1>\n    <p>Welcome to your new project.</p>\n    <script src="script.js"></script>\n  </body>\n</html>` },
    { id: 'file-2', name: 'style.css', language: Language.CSS, content: `body {\n  font-family: sans-serif;\n  background-color: #f0f0f0;\n  color: #333;\n}` },
    { id: 'file-3', name: 'script.js', language: Language.JavaScript, content: `console.log('Project loaded!');` },
  ],
};

const SHARED_PROJECTS_DB_KEY = 'flex-shared-projects';

type ActiveView = 'explorer' | 'source-control';

// --- Sub-components defined inside App.tsx to keep file count low ---

// Header Component
const Header: React.FC<{ theme: Theme; toggleTheme: () => void; onRun: () => void; onShare: () => void; }> = ({ theme, toggleTheme, onRun, onShare }) => {
    return (
        <header className="flex items-center justify-between p-2 bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border text-light-text dark:text-dark-text">
            <div className="flex items-center gap-4">
                <h1 className="text-xl font-bold text-light-primary dark:text-dark-primary">Flex</h1>
                <div className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Code. Run. Build.</div>
            </div>
            <div className="flex items-center gap-4">
                <button onClick={onRun} className="flex items-center gap-2 px-3 py-1.5 text-sm font-semibold rounded-md bg-light-primary text-white dark:bg-dark-primary dark:text-dark-bg hover:opacity-90 transition-opacity">
                    <PlayIcon className="w-4 h-4" /> Run
                </button>
                 <button onClick={onShare} className="p-2 rounded-md hover:bg-light-panel dark:hover:bg-dark-panel transition-colors">
                    <ShareIcon className="w-5 h-5" />
                </button>
                <button onClick={toggleTheme} className="p-2 rounded-md hover:bg-light-panel dark:hover:bg-dark-panel transition-colors">
                    {theme === 'dark' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                </button>
            </div>
        </header>
    );
};

// Output Pane Component
const OutputPane:setActiveTaboutput: string; htmlContent: string; }> = ({ output, htmlContent }) => {
    const [activeTab, setAsetActiveTabctiveTab] = useState<'console' | 'preview'>('console');
    
    return (
        <div className="h-full flex flex-col bg-light-bg dark:bg-dark-bg">
            <div className="flex border-b border-light-border dark:border-dark-border">
                <button 
                    onClick={() => setActiveTab('console')} 
                    className={`px-4 py-2 text-sm ${activeTab === 'console' ? 'border-b-2 border-light-primary dark:border-dark-primary font-semibold' : ''}`}
                >
                    Console
                </button>
                <button 
                    onClick={() => setActiveTab('preview')} 
                    className={`px-4 py-2 text-sm ${activeTab === 'preview' ? 'border-b-2 border-light-primary dark:border-dark-primary font-semibold' : ''}`}
                >
                    Preview
                </button>
            </div>
            <div className="flex-1 p-4 font-mono text-sm overflow-auto">
                {activeTab === 'console' && <pre className="whitespace-pre-wrap">{output}</pre>}
                {activeTab === 'preview' && (
                    <iframe 
                        srcDoc={htmlContent}
                        title="HTML Preview"
                        className="w-full h-full bg-white"
                        sandbox="allow-scripts allow-same-origin"
                    />
                )}
            </div>
        </div>
    );
};

// --- Feature Tour Component & Data ---

const tourSteps = [
  {
    title: "Welcome to Flex!",
    content: "Flex is an AI-powered code editor designed to help you write, run, and build projects faster. Let's take a quick tour of the features aimed at streamlining your development workflow.",
  },
  {
    title: "1. The File Explorer",
    content: "On the left side of the screen, you'll find all your project files. Click on a file to open it in the editor. You can also add new files using the '+' button.",
  },
  {
    title: "2. The Code Editor",
    content: "This is the heart of Flex. Write and edit your HTML, CSS, and JavaScript here. It comes with syntax highlighting to make coding easier.",
  },
  {
    title: "3. Run & Preview",
    content: "Use the 'Run' button in the header to execute your project. You can see your console logs or a live preview of your web app in the pane below the editor.",
  },
   {
    title: "4. Source Control",
    content: "Next to the file explorer, you can access the source control panel to track changes, stage files, and commit your work using a simplified Git-like system.",
  },
  {
    title: "5. Flex AI Assistant",
    content: "On the right, you have a powerful AI assistant. Ask it to explain code, find bugs, or even refactor your entire file with a single click!",
  },
  {
    title: "You're All Set!",
    content: "That's the tour! Feel free to explore and start building your next great project. Happy coding!",
  },
];

const FeatureTourModal: React.FC<{
  isOpen: boolean;
  step: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}> = ({ isOpen, step, onNext, onPrev, onClose }) => {
  if (!isOpen) return null;

  const currentStep = tourSteps[step];
  const isLastStep = step === tourSteps.length - 1;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-light-surface dark:bg-dark-surface rounded-lg shadow-xl p-6 w-full max-w-md m-4 text-light-text dark:text-dark-text animate-fade-in-up">
        <h2 className="text-xl font-bold mb-4 text-light-primary dark:text-dark-primary">{currentStep.title}</h2>
        <p className="text-light-text-secondary dark:text-dark-text-secondary mb-6">{currentStep.content}</p>
        <div className="flex justify-between items-center">
          <div className="text-sm">
            Step {step + 1} of {tourSteps.length}
          </div>
          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={onPrev}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-light-panel dark:bg-dark-panel hover:opacity-90 transition-opacity"
              >
                Previous
              </button>
            )}
            {isLastStep ? (
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-light-primary dark:bg-dark-primary text-white hover:opacity-90 transition-opacity"
              >
                Finish
              </button>
            ) : (
              <button
                onClick={onNext}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-light-primary dark:bg-dark-primary text-white hover:opacity-90 transition-opacity"
              >
                Next
              </button>
            )}
          </div>
        </div>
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

// --- Helper for .gitignore parsing ---
const gitignoreToRegex = (pattern: string): RegExp => {
  const trimmed = pattern.trim();
  if (