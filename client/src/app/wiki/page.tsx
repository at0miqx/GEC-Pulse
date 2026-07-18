'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  FileText,
  Code2,
  AlertTriangle as TriangleAlert,
  Compass,
  BookOpen,
  ChevronRight,
  Lightbulb,
  Copy,
  Check,
  PenLine,
  ThumbsUp,
  Clock,
} from 'lucide-react';
import api from '../lib/api';

interface Author {
  _id: string;
  name: string;
  empId: string;
  avatarUrl: string;
  karmaXp: number;
  isFrontrunner: boolean;
}

interface WikiArticle {
  _id: string;
  author: Author;
  title: string;
  category: string;
  content: string;
  upvotes: number;
  createdAt: string;
}

const CATEGORIES = [
  { id: 'fa1-blueprint', label: 'FA1 Blueprint', icon: BookOpen },
  { id: 'grading-script', label: 'Grading Script Quirks', icon: Code2 },
  { id: 'common-errors', label: 'Common Error Exceptions', icon: TriangleAlert },
  { id: 'stream-strategy', label: 'Stream Selection Strategy', icon: Compass },
];

export default function WikiPage() {
  const [articles, setArticles] = useState<WikiArticle[]>([]);
  const [activeCategory, setActiveCategory] = useState('common-errors');
  const [selectedArticle, setSelectedArticle] = useState<WikiArticle | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);

  const fetchArticles = useCallback(async () => {
    try {
      const params: Record<string, string> = {};
      if (activeCategory) params.category = activeCategory;
      if (searchQuery) params.search = searchQuery;
      const res = await api.get('/wiki', { params });
      setArticles(res.data);
      // Auto-select first article
      if (res.data.length > 0 && (!selectedArticle || selectedArticle.category !== activeCategory)) {
        setSelectedArticle(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch wiki articles:', err);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleCopyCode = (code: string, blockId: string) => {
    navigator.clipboard.writeText(code);
    setCopiedBlock(blockId);
    setTimeout(() => setCopiedBlock(null), 2000);
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const hrs = Math.floor(diff / 3600000);
    if (hrs < 1) return 'just now';
    if (hrs < 24) return `${hrs} hours ago`;
    return `${Math.floor(hrs / 24)} days ago`;
  };

  // Parse markdown-like content into rendered elements
  const renderContent = (content: string) => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let i = 0;
    let blockIndex = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Code blocks
      if (line.trim().startsWith('```')) {
        const lang = line.trim().replace('```', '').trim();
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing ```
        const codeText = codeLines.join('\n');
        const bid = `block-${blockIndex++}`;

        elements.push(
          <div key={bid} className="relative group my-4 rounded-xl overflow-hidden border border-border">
            <div className="flex items-center justify-between px-4 py-2 bg-[#1e293b] text-white/60 text-[10px] font-mono uppercase tracking-wider">
              <span>{lang || 'CODE'}</span>
              <button
                onClick={() => handleCopyCode(codeText, bid)}
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                {copiedBlock === bid ? (
                  <><Check className="w-3 h-3" /> Copied</>
                ) : (
                  <><Copy className="w-3 h-3" /> Copy</>
                )}
              </button>
            </div>
            <pre className="bg-[#0f172a] text-[#e2e8f0] p-4 text-sm leading-relaxed overflow-x-auto font-mono">
              {codeText}
            </pre>
          </div>
        );
        continue;
      }

      // Blockquotes / warnings
      if (line.trim().startsWith('>')) {
        const quoteText = line.trim().replace(/^>\s*/, '');
        const isWarning = quoteText.includes('⚠️') || quoteText.includes('ATTENTION') || quoteText.includes('WARNING');
        elements.push(
          <div
            key={`quote-${i}`}
            className={`my-4 p-4 rounded-lg border-l-4 ${
              isWarning
                ? 'bg-warning-light border-warning'
                : 'bg-primary-light border-primary'
            }`}
          >
            {isWarning && (
              <p className="text-sm font-bold text-warning mb-1 flex items-center gap-2">
                <TriangleAlert className="w-4 h-4" /> Attention
              </p>
            )}
            <p className={`text-sm ${isWarning ? 'text-warning/90' : 'text-primary/90'}`}>
              {quoteText.replace('⚠️ ATTENTION:', '').replace('**', '').trim()}
            </p>
          </div>
        );
        i++;
        continue;
      }

      // H2 headings
      if (line.trim().startsWith('## ')) {
        elements.push(
          <h2 key={`h2-${i}`} className="text-xl font-bold text-text-primary mt-8 mb-3">
            {line.replace('## ', '')}
          </h2>
        );
        i++;
        continue;
      }

      // H3 headings
      if (line.trim().startsWith('### ')) {
        elements.push(
          <h3 key={`h3-${i}`} className="text-lg font-semibold text-text-primary mt-6 mb-2">
            {line.replace('### ', '')}
          </h3>
        );
        i++;
        continue;
      }

      // Tables
      if (line.includes('|') && lines[i + 1]?.includes('---')) {
        const headerCells = line.split('|').filter(Boolean).map((c) => c.trim());
        i += 2; // skip header + separator
        const rows: string[][] = [];
        while (i < lines.length && lines[i].includes('|')) {
          rows.push(lines[i].split('|').filter(Boolean).map((c) => c.trim()));
          i++;
        }
        elements.push(
          <div key={`table-${blockIndex++}`} className="my-4 overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface">
                  {headerCells.map((cell, ci) => (
                    <th key={ci} className="px-4 py-2.5 text-left text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-border">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr key={ri} className="border-b border-border last:border-0 hover:bg-surface/50 transition-colors">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-4 py-2.5 text-text-primary">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // List items
      if (line.trim().startsWith('- ') || line.trim().match(/^\d+\./)) {
        const listItems: string[] = [];
        while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().match(/^\d+\./) || lines[i].trim().startsWith('  '))) {
          listItems.push(lines[i].trim().replace(/^[-\d.]+\s*/, ''));
          i++;
        }
        elements.push(
          <ul key={`list-${blockIndex++}`} className="my-3 space-y-1.5 pl-1">
            {listItems.map((item, li) => (
              <li key={li} className="flex items-start gap-2 text-sm text-text-primary leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                <span>{renderInlineCode(item)}</span>
              </li>
            ))}
          </ul>
        );
        continue;
      }

      // Empty lines
      if (line.trim() === '') {
        i++;
        continue;
      }

      // Regular paragraphs
      elements.push(
        <p key={`p-${i}`} className="text-sm text-text-primary leading-relaxed my-2">
          {renderInlineCode(line)}
        </p>
      );
      i++;
    }

    return elements;
  };

  // Handle inline code and bold
  const renderInlineCode = (text: string): React.ReactNode => {
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={i} className="px-1.5 py-0.5 bg-accent-light text-accent rounded text-xs font-mono font-semibold">
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="p-6 max-w-[1200px] space-y-5">
      {/* Search Header */}
      <div className="card bg-white p-0 overflow-hidden">
        <div className="p-5">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search internal exam patterns, grading scripts, or error logs..."
              className="w-full pl-12 pr-20 py-3.5 rounded-xl border border-border bg-surface text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2 py-1 bg-white rounded-md border border-border text-[10px] font-mono text-text-muted">
              CMD + K
            </div>
          </div>
          <p className="text-xs text-text-muted mt-2.5 pl-1">
            Institutional memory curated natively by Frontrunners. Public LLMs and outside search engines do not have access to internal validation logic.
          </p>
        </div>
      </div>

      {/* Main Content: Left nav + Right article */}
      <div className="flex gap-5">
        {/* Left Navigation Column */}
        <div className="w-[280px] flex-shrink-0 space-y-4">
          <div className="card p-3">
            <p className="text-[10px] font-semibold tracking-widest text-text-muted uppercase px-2 mb-2">
              Knowledge Clusters
            </p>
            <nav className="space-y-0.5">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                const articleCount = articles.filter(a => a.category === cat.id || isActive).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setSelectedArticle(null);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all text-left ${
                      isActive
                        ? 'bg-primary-light text-primary font-semibold'
                        : 'text-text-secondary hover:bg-surface hover:text-text-primary'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1">{cat.label}</span>
                    <ChevronRight className={`w-4 h-4 transition-transform ${isActive ? 'text-primary' : 'text-text-muted'}`} />
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Pro Tip */}
          <div className="bg-warning-light rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-warning" />
              <p className="text-xs font-bold text-warning uppercase tracking-wider">Pro Tip</p>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Use <span className="font-semibold text-primary">#tags</span> to filter specific legacy versions.
            </p>
          </div>

          {/* Article List */}
          {articles.length > 1 && (
            <div className="card p-3">
              <p className="text-[10px] font-semibold tracking-widest text-text-muted uppercase px-2 mb-2">
                Articles
              </p>
              <div className="space-y-0.5">
                {articles.map((article) => (
                  <button
                    key={article._id}
                    onClick={() => setSelectedArticle(article)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all ${
                      selectedArticle?._id === article._id
                        ? 'bg-primary-light text-primary font-semibold'
                        : 'text-text-secondary hover:bg-surface'
                    }`}
                  >
                    {article.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Content Panel */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="card flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : !selectedArticle ? (
            <div className="card text-center py-20">
              <FileText className="w-12 h-12 text-text-muted mx-auto mb-3" />
              <p className="text-text-muted text-sm">Select a category and article to view.</p>
            </div>
          ) : (
            <div className="card animate-fade-in">
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-xs text-text-muted mb-5">
                <span>Wiki Vault</span>
                <ChevronRight className="w-3 h-3" />
                <span>{CATEGORIES.find((c) => c.id === selectedArticle.category)?.label}</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-primary font-semibold truncate">{selectedArticle.title.split('—')[0]?.trim()}</span>
              </div>

              {/* Article Header */}
              <h1 className="text-2xl font-bold text-text-primary leading-tight mb-4">
                {selectedArticle.title}
              </h1>

              {/* Author & Meta */}
              <div className="flex items-center gap-3 mb-6 pb-5 border-b border-border">
                <img
                  src={selectedArticle.author.avatarUrl}
                  alt={selectedArticle.author.name}
                  className="w-8 h-8 rounded-full bg-surface"
                />
                <div className="flex-1">
                  <p className="text-sm text-text-primary">
                    Last edited by <span className="font-semibold">{selectedArticle.author.name}</span>
                    <span className="text-text-muted"> · {timeAgo(selectedArticle.createdAt)}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge text-[10px] bg-surface text-text-muted border border-border">LEGACY V2.4</span>
                  <span className="badge badge-accent text-[10px]">CRITICAL</span>
                </div>
              </div>

              {/* Article Body */}
              <div className="prose-sm max-w-none">
                {renderContent(selectedArticle.content)}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between mt-8 pt-5 border-t border-border">
                <div className="flex items-center gap-4">
                  <button className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-primary transition-colors">
                    <ThumbsUp className="w-4 h-4" />
                    <span className="font-semibold">{selectedArticle.upvotes}</span> upvotes
                  </button>
                  <span className="text-text-muted">·</span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                    <Clock className="w-3.5 h-3.5" />
                    {timeAgo(selectedArticle.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Contribute Button */}
          <button className="btn-primary w-full mt-4 py-3">
            <PenLine className="w-4 h-4" />
            Contribute Entry
          </button>
        </div>
      </div>
    </div>
  );
}
