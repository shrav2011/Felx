import React, { useState, useEffect, useRef } from 'react';
import { createChat, refactorCodeWithAi } from '../services/geminiService';
import { FileData } from '../types';
import { LoadingSpinner, WandIcon, UserCircleIcon, PlusIcon } from './icons';
import type { Chat } from '@google/genai';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface Message {
  sender: 'user' | 'ai';
  content: string;
}

// A dedicated component for rendering code blocks with an "Insert" button.
const CodeBlock: React.FC<{ language: string; codeText: string; onCodeInsert?: (code: string) => void; }> = ({ language, codeText, onCodeInsert }) => {
    const [inserted, setInserted] = useState(false);

    const handleInsert = () => {
        if (onCodeInsert) {
            onCodeInsert(codeText);
            setInserted(true);
            setTimeout(() => setInserted(false), 2000);
        }
    };

    return (
        <div className="relative group my-2">
            <SyntaxHighlighter
                // @ts-ignore - style prop has a type mismatch
                style={vscDarkPlus}
                language={language}
                PreTag="div"
                className="rounded-md !bg-dark-panel p-3 pt-10 text-sm"
            >
                {codeText}
            </SyntaxHighlighter>
            {onCodeInsert && (
                 <div className="absolute top-0 right-0 p-2 flex items-center gap-2 w-full justify-end bg-gradient-to-b from-dark-panel to-transparent rounded-t-md">
                    <button
                        onClick={handleInsert}
                        disabled={inserted}
                        className="flex items-center gap-1.5 px-2 py-1 text-xs rounded-md bg-light-panel dark:bg-dark-surface hover:bg-light-primary/20 dark:hover:bg-dark-primary/20 disabled:bg-emerald-600 disabled:text-white transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                    >
                        {inserted ? (
                            <>✓ Inserted</>
                        ) : (
                            <>
                                <PlusIcon className="w-3 h-3" />
                                Insert Code
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
};


// Advanced component to render markdown content from the AI with syntax highlighting.
const MarkdownRenderer = ({ content, onCodeInsert }: { content: string, onCodeInsert?: (code: string) => void }) => {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none text-left">
      <ReactMarkdown
        components={{
          code({ node, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const codeText = String(children).replace(/\n$/, '');

            return match ? (
               <CodeBlock
                  language={match[1]}
                  codeText={codeText}
                  onCodeInsert={onCodeInsert}
              />
            ) : (
              <code className="bg-light-panel/50 dark:bg-dark-panel/50 text-light-primary dark:text-dark-secondary px-1.5 py-1 rounded-md font-mono text-sm" {...props}>
                {children}
              </code>
            );
          },
          ul: ({ node, ...props }) => <ul className="list-disc list-outside pl-5 my-2 space-y-1" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-decimal list-outside pl-5 my-2 space-y-1" {...props} />,
          p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
          a: ({ node, ...props }) => <a className="text-light-primary dark:text-dark-primary hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};


const AiAssistant: React.FC<{ activeFile: FileData | null; onCodeUpdate: (newCode: string) => void; onCodeInsert: (code: string) => void; }> = ({ activeFile, onCodeUpdate, onCodeInsert }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeFile) {
      const newChat = createChat(activeFile.language);
      setChatSession(newChat);
      setMessages([
        { sender: 'ai', content: `Hi! I'm Flex AI. How can I help with **${activeFile.name}**?` }
      ]);
    } else {
      setChatSession(null);
      setMessages([
        { sender: 'ai', content: "Please select a file to start chatting." }
      ]);
    }
  }, [activeFile]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handlePrompt = async (presetPrompt?: string) => {
    const currentPrompt = presetPrompt || prompt;
    if (!currentPrompt.trim() || !activeFile) return;

    setMessages(prev => [...prev, { sender: 'user', content: currentPrompt }]);
    setPrompt('');
    setIsLoading(true);

    if (currentPrompt === "Refactor code") {
      try {
        const refactoredCode = await refactorCodeWithAi(activeFile.content, activeFile.language);
        onCodeUpdate(refactoredCode);
        setMessages(prev => [...prev, { sender: 'ai', content: "✅ Code refactored successfully and updated in the editor." }]);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Sorry, something went wrong during refactoring.";
        setMessages(prev => [...prev, { sender: 'ai', content: `❌ Refactor failed: ${errorMessage}` }]);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (!chatSession) {
        setMessages(prev => [...prev, { sender: 'ai', content: "Sorry, the chat session isn't active. Please select a file." }]);
        setIsLoading(false);
        return;
    }

    try {
      // FIX: The sendMessage method expects an object with a `message` property.
      const response = await chatSession.sendMessage({ message: currentPrompt });
      setMessages(prev => [...prev, { sender: 'ai', content: response.text }]);
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "Sorry, something went wrong. Please try again.";
      setMessages(prev => [...prev, { sender: 'ai', content: `Error: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const presetPrompts = ["Explain this code", "Find potential bugs", "Suggest improvements", "Refactor code"];

  return (
    <div className="h-full flex flex-col bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
      <div className="p-4 border-b border-light-border dark:border-dark-border flex items-center gap-2">
        <WandIcon className="w-5 h-5 text-light-primary dark:text-dark-primary" />
        <h2 className="font-bold">Flex AI Assistant</h2>
      </div>
      <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 w-full ${msg.sender === 'user' ? 'justify-end' : ''}`}>
            {msg.sender === 'ai' && (
              <div className="w-8 h-8 rounded-full bg-light-primary/20 dark:bg-dark-primary/20 flex items-center justify-center flex-shrink-0">
                <WandIcon className="w-5 h-5 text-light-primary dark:text-dark-primary" />
              </div>
            )}
            <div className={`max-w-[80%] rounded-lg px-3 py-2 ${
              msg.sender === 'user'
                ? 'bg-light-primary dark:bg-dark-primary text-white'
                : 'bg-light-surface dark:bg-dark-surface'
            }`}>
              <MarkdownRenderer 
                content={msg.content} 
                onCodeInsert={msg.sender === 'ai' ? onCodeInsert : undefined}
              />
            </div>
             {msg.sender === 'user' && (
              <div className="w-8 h-8 rounded-full bg-light-surface dark:bg-dark-surface flex items-center justify-center flex-shrink-0">
                  <UserCircleIcon className="w-6 h-6 text-light-text-secondary dark:text-dark-text-secondary" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
            <div className="flex items-start gap-3 w-full">
                <div className="w-8 h-8 rounded-full bg-light-primary/20 dark:bg-dark-primary/20 flex items-center justify-center flex-shrink-0">
                    <WandIcon className="w-5 h-5 text-light-primary dark:text-dark-primary" />
                </div>
                <div className="max-w-[80%] rounded-lg px-3 py-2 bg-light-surface dark:bg-dark-surface flex items-center justify-center h-10">
                    <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 bg-light-text-secondary dark:bg-dark-text-secondary rounded-full animate-bounce" style={{ animationDelay: '-0.3s' }}></span>
                        <span className="h-2 w-2 bg-light-text-secondary dark:bg-dark-text-secondary rounded-full animate-bounce" style={{ animationDelay: '-0.15s' }}></span>
                        <span className="h-2 w-2 bg-light-text-secondary dark:bg-dark-text-secondary rounded-full animate-bounce"></span>
                    </div>
                </div>
            </div>
        )}
      </div>
      <div className="p-4 border-t border-light-border dark:border-dark-border space-y-2">
        <div className="flex gap-2 flex-wrap">
            {presetPrompts.map(p => (
                <button 
                    key={p}
                    onClick={() => handlePrompt(p)}
                    disabled={isLoading || !activeFile}
                    className="px-3 py-1 text-xs rounded-full bg-light-surface dark:bg-dark-surface hover:bg-light-panel dark:hover:bg-dark-panel disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {p}
                </button>
            ))}
        </div>
        <div className="flex gap-2">
            <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handlePrompt()}
                placeholder={activeFile ? "Ask AI for help..." : "Select a file..."}
                disabled={isLoading || !activeFile}
                className="flex-1 w-full px-3 py-2 text-sm rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
            <button
                onClick={() => handlePrompt()}
                disabled={isLoading || !prompt.trim() || !activeFile}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-light-primary dark:bg-dark-primary text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
                {isLoading ? <LoadingSpinner /> : 'Send'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default AiAssistant;