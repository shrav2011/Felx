
import React, { useState, useEffect, useRef } from 'react';

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
}

const Editor: React.FC<EditorProps> = ({ value, onChange, language }) => {
  const [lineCount, setLineCount] = useState(1);
  const lineCounterRef = useRef<HTMLDivElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const lines = value.split('\n').length;
    setLineCount(lines > 0 ? lines : 1);
  }, [value]);

  const handleScroll = () => {
    if (lineCounterRef.current && textAreaRef.current) {
      lineCounterRef.current.scrollTop = textAreaRef.current.scrollTop;
    }
  };

  const handleEditorChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="flex h-full font-mono text-sm bg-light-surface dark:bg-dark-surface rounded-md overflow-hidden">
      <div
        ref={lineCounterRef}
        className="line-numbers p-4 pr-2 text-right text-light-text-secondary dark:text-dark-text-secondary bg-light-bg dark:bg-dark-bg select-none overflow-y-hidden"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <textarea
        ref={textAreaRef}
        value={value}
        onChange={handleEditorChange}
        onScroll={handleScroll}
        className="flex-1 p-4 bg-transparent text-light-text dark:text-dark-text outline-none resize-none placeholder:text-gray-500"
        spellCheck="false"
        autoCapitalize="off"
        autoCorrect="off"
        placeholder={`// Write your ${language} code here...`}
      />
    </div>
  );
};

export default Editor;
