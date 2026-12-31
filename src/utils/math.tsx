import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

type Segment = { type: 'text' | 'inline' | 'display'; value: string };

function tokenize(input: string): Segment[] {
  const segments: Segment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ type: 'display', value: token.slice(2, -2).trim() });
    } else {
      segments.push({ type: 'inline', value: token.slice(1, -1).trim() });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }
  return segments;
}

function renderInlineBold(text: string, keyPrefix: number): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${keyPrefix}-${idx}`}>{part}</React.Fragment>;
  });
}

export const MathText: React.FC<MathTextProps> = ({ text, className }) => {
  const rendered = useMemo(() => {
    return tokenize(text).map((seg, i) => {
      if (seg.type === 'text') {
        return <React.Fragment key={i}>{renderInlineBold(seg.value, i)}</React.Fragment>;
      }
      try {
        const html = katex.renderToString(seg.value, {
          displayMode: seg.type === 'display',
          throwOnError: false,
          strict: false,
        });
        return seg.type === 'display' ? (
          <div key={i} className="my-1.5 overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <span key={i} dangerouslySetInnerHTML={{ __html: html }} />
        );
      } catch {
        return <code key={i}>{seg.value}</code>;
      }
    });
  }, [text]);

  return <span className={className}>{rendered}</span>;
};

export const MathBlock: React.FC<{ tex: string; className?: string }> = ({ tex, className }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: true, throwOnError: false, strict: false });
    } catch {
      return tex;
    }
  }, [tex]);

  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};
