import React, { useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Maximize2, Minimize2, Plus, Minus, Crosshair, X, ArrowLeft } from 'lucide-react';
import { MIND_MAPS } from '../../data/seed';
import { MindMapNode, VaultTab } from '../../types';
import { useApp } from '../../store';
import { Badge } from '../../components/ui/Primitives';
import { BridgeText, LangModeSwitch } from '../../components/ui/BridgeText';
import { MathBlock } from '../../utils/math';
import { cn } from '../../utils/cn';

export const MindMapsView: React.FC<{ onSelectTab: (tab: VaultTab) => void }> = ({ onSelectTab }) => {
  const { state, setLanguage, playClick } = useApp();
  const lang = state.settings.language;
  const bn = lang === 'bn' || lang === 'bridge';

  const [mapId, setMapId] = useState(MIND_MAPS[0].id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeRecall, setActiveRecall] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const draggingRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const activeMap = useMemo(
    () => MIND_MAPS.find((m) => m.id === mapId) || MIND_MAPS[0],
    [mapId]
  );

  const selectedNode: MindMapNode | null = useMemo(
    () => activeMap.nodes.find((n) => n.id === selectedId) || null,
    [activeMap, selectedId]
  );

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedId(null);
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    setPan({
      x: draggingRef.current.px + (e.clientX - draggingRef.current.x),
      y: draggingRef.current.py + (e.clientY - draggingRef.current.y),
    });
  };
  const onPointerUp = () => {
    draggingRef.current = null;
  };

  return (
    <div
      className={cn(
        'flex flex-col rounded-2xl border border-border bg-bg overflow-hidden shadow-[var(--card-shadow)]',
        fullscreen ? 'fixed inset-0 z-50 rounded-none border-0' : 'h-[72dvh] min-h-[480px]'
      )}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 sm:px-4 py-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <select
            aria-label="Select Chapter"
            value={mapId}
            onChange={(e) => {
              playClick();
              setMapId(e.target.value);
              setSelectedId(null);
              setRevealedIds({});
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="rounded-xl border border-border-input bg-bg px-3 py-1.5 text-xs sm:text-sm font-semibold text-text"
          >
            {MIND_MAPS.map((m) => (
              <option key={m.id} value={m.id}>
                {bn ? m.chapterBn : m.chapterEn}
              </option>
            ))}
          </select>

          <div className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-3 py-1.5 text-xs">
            <button
              type="button"
              onClick={handleResetView}
              className="font-semibold text-accent-hover hover:underline cursor-pointer"
            >
              Overview
            </button>
            <span className="text-text-muted">/</span>
            <span className="text-text-muted">
              {selectedNode ? (bn ? selectedNode.labelBn : selectedNode.labelEn) : 'All Branches'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <LangModeSwitch
            value={lang}
            onChange={(next) => {
              playClick();
              setLanguage(next);
            }}
            compact
            className="hidden sm:inline-flex"
          />
          <button
            type="button"
            aria-label="Active Recall"
            onClick={() => {
              playClick();
              setActiveRecall((r) => !r);
              setRevealedIds({});
            }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer',
              activeRecall
                ? 'border-gold bg-[var(--gold-soft)] text-gold'
                : 'border-border bg-bg text-text-muted hover:text-text'
            )}
          >
            {activeRecall ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Active Recall</span>
          </button>

          <button
            type="button"
            aria-label="Fullscreen"
            onClick={() => setFullscreen((f) => !f)}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-bg text-text-muted hover:text-text cursor-pointer"
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            aria-label="Back to Dashboard"
            onClick={() => (fullscreen ? setFullscreen(false) : onSelectTab('cockpit'))}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-bg text-text-muted hover:text-text cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas & Inspector */}
      <div className="relative flex-1 flex min-h-0">
        <div className="relative flex-1 dot-grid overflow-hidden touch-none select-none">
          <svg
            viewBox="0 0 900 520"
            className="w-full h-full cursor-grab active:cursor-grabbing"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
          >
            <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`} style={{ transformOrigin: 'center' }}>
              {/* Smooth Bezier Connections */}
              {activeMap.nodes.map((node) => {
                if (!node.parentId) return null;
                const parent = activeMap.nodes.find((p) => p.id === node.parentId);
                if (!parent) return null;
                const mx = (parent.x + node.x) / 2;
                const d = `M ${parent.x} ${parent.y} C ${mx} ${parent.y}, ${mx} ${node.y}, ${node.x} ${node.y}`;
                return (
                  <path
                    key={`edge-${node.id}`}
                    d={d}
                    fill="none"
                    stroke={node.color}
                    strokeWidth="2.5"
                    strokeOpacity="0.65"
                  />
                );
              })}

              {/* Interactive Nodes */}
              {activeMap.nodes.map((node) => {
                const isRoot = !node.parentId;
                const selected = node.id === selectedId;
                const hidden = activeRecall && !isRoot && !revealedIds[node.id];
                const label = bn ? node.labelBn : node.labelEn;
                const width = isRoot ? 190 : 158;
                const height = isRoot ? 56 : 46;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x - width / 2}, ${node.y - height / 2})`}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      playClick('flip');
                      setSelectedId(node.id);
                      if (hidden) setRevealedIds((p) => ({ ...p, [node.id]: true }));
                    }}
                  >
                    <rect
                      width={width}
                      height={height}
                      rx={14}
                      fill={selected ? node.color : 'var(--surface)'}
                      stroke={selected ? '#f5b83d' : node.color}
                      strokeWidth={selected ? 3 : 2}
                    />
                    <text
                      x={width / 2}
                      y={height / 2 + 5}
                      textAnchor="middle"
                      fontSize={isRoot ? 14 : 12.5}
                      fontWeight={700}
                      fill={selected ? '#ffffff' : 'var(--text)'}
                    >
                      {hidden ? 'Tap to recall ?' : label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Floating Zoom Controls */}
          <div className="absolute right-3 bottom-3 flex flex-col gap-1.5">
            <button
              type="button"
              aria-label="Zoom In"
              onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface/95 text-text hover:border-gold cursor-pointer shadow-lg"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Zoom Out"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface/95 text-text hover:border-gold cursor-pointer shadow-lg"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Focus Chapter Overview"
              onClick={handleResetView}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface/95 text-text hover:border-gold cursor-pointer shadow-lg"
            >
              <Crosshair className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Concept Deep Dive Inspector */}
        {selectedNode && (
          <aside className="absolute inset-x-0 bottom-0 sm:static sm:w-80 border-t sm:border-t-0 sm:border-l border-border bg-surface p-4 space-y-3 max-h-[55%] sm:max-h-none overflow-y-auto shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Badge tone="gold">Concept Deep Dive</Badge>
                <h3 className="text-base font-extrabold text-text mt-1.5">
                  {bn ? selectedNode.labelBn : selectedNode.labelEn}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close Inspector"
                onClick={() => setSelectedId(null)}
                className="rounded-lg p-1 text-text-muted hover:text-text cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <BridgeText
              textBn={selectedNode.summaryBn}
              textEn={selectedNode.summaryEn}
              lang={lang}
              className="block text-xs sm:text-sm text-text-muted leading-relaxed"
            />
            {selectedNode.formulas && selectedNode.formulas.length > 0 && (
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-widest text-gold">Key Formulas</div>
                {selectedNode.formulas.map((f) => (
                  <div key={f} className="rounded-xl border border-border bg-bg/70 px-3 py-2 text-text overflow-x-auto">
                    <MathBlock tex={f} className="text-xs sm:text-sm" />
                  </div>
                ))}
              </div>
            )}
            {selectedNode.trapNote && (
              <div className="rounded-xl border border-warning/35 bg-[var(--warning-soft)] p-3 text-xs text-warning">
                <strong>Board Trap:</strong> {selectedNode.trapNote}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};
