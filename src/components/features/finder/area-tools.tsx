'use client';

import { Circle as CircleIcon, Crosshair, Pentagon, Undo2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { POLYGON_CORNERS, RADIUS_KM, type SearchArea } from '@/lib/finder/area';
import { formatDistance } from '@/lib/utils/format';

/**
 * Radius and draw-area tools of the map (FR-64). The draft is only searched on "Search here".
 * "Use map centre" does the same as a tap, so the tools also work with the keyboard.
 */
export function AreaTools({
  draft,
  pending,
  onStart,
  onChange,
  onUseCenter,
  onCancel,
  onApply,
}: {
  draft: SearchArea | null;
  pending: boolean;
  onStart: (type: SearchArea['type']) => void;
  onChange: (draft: SearchArea) => void;
  onUseCenter: () => void;
  onCancel: () => void;
  onApply: () => void;
}) {
  const t = useTranslations('finder');
  const toggle = (type: SearchArea['type']) => (draft?.type === type ? onCancel() : onStart(type));

  return (
    <div className="mb-3 space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('areaTools')}>
        <Chip selected={draft?.type === 'radius'} onClick={() => toggle('radius')}>
          {draft?.type !== 'radius' && <CircleIcon aria-hidden className="size-3.5" />}
          {t('radiusTool')}
        </Chip>
        <Chip selected={draft?.type === 'polygon'} onClick={() => toggle('polygon')}>
          {draft?.type !== 'polygon' && <Pentagon aria-hidden className="size-3.5" />}
          {t('drawTool')}
        </Chip>
      </div>

      {draft && (
        <div className="border-border bg-surface space-y-3 rounded-[var(--radius-card)] border p-4">
          <p className="text-small text-muted" role="status">
            {draft.type === 'radius'
              ? t('radiusHint')
              : t('drawHint', { count: draft.points.length, max: POLYGON_CORNERS.max })}
          </p>
          {draft.type === 'radius' && (
            <div className="flex items-center gap-3">
              <label htmlFor="radius-km" className="text-small shrink-0 font-medium">
                {t('radius')}
              </label>
              <input
                id="radius-km"
                type="range"
                min={RADIUS_KM.min}
                max={RADIUS_KM.max}
                step={RADIUS_KM.step}
                value={draft.km}
                aria-valuetext={formatDistance(draft.km * 1000)}
                onChange={(e) => onChange({ ...draft, km: Number(e.target.value) })}
                className="accent-primary h-9 w-full max-w-xs min-w-0"
              />
              <span className="text-small ltr-nums w-14 shrink-0 text-end font-semibold">
                {formatDistance(draft.km * 1000)}
              </span>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              loading={pending}
              disabled={draft.type === 'polygon' && draft.points.length < POLYGON_CORNERS.min}
              onClick={onApply}
            >
              {t('searchHere')}
            </Button>
            <Button size="sm" variant="outline" onClick={onUseCenter}>
              <Crosshair aria-hidden className="size-4" />
              {t(draft.type === 'radius' ? 'useCenter' : 'addCenter')}
            </Button>
            {draft.type === 'polygon' && (
              <Button
                size="sm"
                variant="outline"
                disabled={draft.points.length === 0}
                onClick={() => onChange({ ...draft, points: draft.points.slice(0, -1) })}
              >
                <Undo2 aria-hidden className="size-4" />
                {t('undoCorner')}
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={onCancel}>
              {t('cancelArea')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
