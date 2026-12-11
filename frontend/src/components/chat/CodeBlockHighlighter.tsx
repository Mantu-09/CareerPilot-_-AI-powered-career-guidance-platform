import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeBlockHighlighterProps {
  language: string;
  code: string;
}

const CodeBlockHighlighter: React.FC<CodeBlockHighlighterProps> = ({ language, code }) => {
  return (
    <SyntaxHighlighter
      style={oneDark as any}
      language={language}
      PreTag="div"
      className="rounded-xl text-sm my-3 overflow-x-auto"
    >
      {code}
    </SyntaxHighlighter>
  );
};

export default CodeBlockHighlighter;
