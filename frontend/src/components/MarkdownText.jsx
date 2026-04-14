import React from 'react';

/**
 * Lightweight markdown renderer for AI-generated text.
 * Handles: **bold**, `inline code`, ```code blocks```, * lists, - lists, numbered lists, headings, newlines.
 */
function MarkdownText({ text, className = '' }) {
  if (!text) return null;

  const blocks = parseBlocks(text);

  return (
    <div className={`markdown-text space-y-3 ${className}`}>
      {blocks.map((block, i) => renderBlock(block, i))}
    </div>
  );
}

function parseBlocks(text) {
  const lines = text.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push({ type: 'code', content: codeLines.join('\n'), lang });
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({ type: 'heading', level: headingMatch[1].length, content: headingMatch[2] });
      i++;
      continue;
    }

    // List items (collect consecutive)
    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s*\d+[.)]\s+/.test(lines[i]))) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, '').replace(/^\s*\d+[.)]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    // Empty line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Paragraph (collect consecutive non-empty, non-special lines)
    const paraLines = [];
    while (i < lines.length && lines[i].trim() !== '' && !lines[i].trim().startsWith('```') && !lines[i].match(/^#{1,3}\s/) && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\d+[.)]\s+/.test(lines[i])) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', content: paraLines.join(' ') });
    }
  }

  return blocks;
}

function renderBlock(block, key) {
  switch (block.type) {
    case 'code':
      return (
        <pre key={key} className="px-4 py-3 rounded-xl font-jetbrains text-xs text-[#c8c8d0] leading-5 overflow-x-auto"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <code>{block.content}</code>
        </pre>
      );

    case 'heading':
      const sizes = { 1: 'text-lg', 2: 'text-base', 3: 'text-sm' };
      return (
        <div key={key} className={`${sizes[block.level] || 'text-sm'} font-bold text-[#f0f0f5]`}>
          {renderInline(block.content)}
        </div>
      );

    case 'list':
      return (
        <ul key={key} className="space-y-1.5 pl-1">
          {block.items.map((item, j) => (
            <li key={j} className="flex items-start gap-2 text-sm text-[#c8c8d0] leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ background: '#6366f1' }} />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );

    case 'paragraph':
    default:
      return (
        <p key={key} className="text-sm text-[#c8c8d0] leading-relaxed">
          {renderInline(block.content)}
        </p>
      );
  }
}

function renderInline(text) {
  if (!text) return text;

  // Split by inline patterns: **bold**, `code`, *italic*
  const parts = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // Bold **text** (must check before italic)
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    // Inline code `text`
    const codeMatch = remaining.match(/`([^`]+)`/);
    // Italic *text* (single asterisk, not preceded/followed by another *)
    const italicMatch = remaining.match(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/);

    // Find earliest match
    let earliest = null;
    let earliestIdx = Infinity;

    if (boldMatch && remaining.indexOf(boldMatch[0]) < earliestIdx) {
      earliestIdx = remaining.indexOf(boldMatch[0]);
      earliest = { type: 'bold', match: boldMatch };
    }
    if (codeMatch && remaining.indexOf(codeMatch[0]) < earliestIdx) {
      earliestIdx = remaining.indexOf(codeMatch[0]);
      earliest = { type: 'code', match: codeMatch };
    }
    if (italicMatch && remaining.indexOf(italicMatch[0]) < earliestIdx) {
      earliestIdx = remaining.indexOf(italicMatch[0]);
      earliest = { type: 'italic', match: italicMatch };
    }

    if (!earliest) {
      parts.push(remaining);
      break;
    }

    // Add text before the match
    if (earliestIdx > 0) {
      parts.push(remaining.slice(0, earliestIdx));
    }

    if (earliest.type === 'bold') {
      parts.push(
        <strong key={key++} className="font-semibold text-[#f0f0f5]">{earliest.match[1]}</strong>
      );
      remaining = remaining.slice(earliestIdx + earliest.match[0].length);
    } else if (earliest.type === 'code') {
      parts.push(
        <code key={key++} className="px-1.5 py-0.5 rounded font-jetbrains text-xs text-[#818cf8]"
          style={{ background: 'rgba(99,102,241,0.1)' }}>
          {earliest.match[1]}
        </code>
      );
      remaining = remaining.slice(earliestIdx + earliest.match[0].length);
    } else if (earliest.type === 'italic') {
      parts.push(
        <em key={key++} className="italic text-[#c8c8d0]">{earliest.match[1]}</em>
      );
      remaining = remaining.slice(earliestIdx + earliest.match[0].length);
    }
  }

  return parts;
}

export default MarkdownText;
