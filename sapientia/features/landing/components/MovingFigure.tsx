'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import type { Character } from '@/features/characters/interfaces/character.interface';
import { cellCount, cellPosition } from '@/features/characters/services/sprite-sheet.service';
import { prefersReducedMotion } from '@/shared/services/motion.service';
import { photoLoop } from '../services/moving-photo.service';
import styles from '../styles/Landing.module.css';

interface MovingFigureProps {
  character: Character;
  /** Idle loops between attacks. */
  idleRounds: number;
  /** Wait before the first step, so two figures in one photograph do not strike together. */
  delayMs?: number;
  /** False when the reader has paused the moving pictures: the figure holds its first frame. */
  moving: boolean;
  className?: string;
}

/**
 * A battle character as a figure in a moving photograph. Frames are set straight on the element's style, as SpriteFigure does,
 * so the loop never re-renders React. Decorative: the photograph's caption says what it shows.
 */
export function MovingFigure({ character, idleRounds, delayMs = 0, moving, className }: MovingFigureProps) {
  const sheet = character.spriteSheet;
  const node = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = (cell: number) => {
      if (node.current) node.current.style.backgroundPosition = cellPosition(sheet, cell);
    };
    show(sheet.frames.idle.first);
    if (!moving || prefersReducedMotion()) return undefined;

    const loop = photoLoop(sheet, idleRounds);
    let step = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      const frame = loop[step];
      show(frame.cell);
      step = (step + 1) % loop.length;
      timer = setTimeout(next, frame.ms);
    };
    timer = setTimeout(next, delayMs);
    return () => clearTimeout(timer);
  }, [sheet, idleRounds, delayMs, moving]);

  const style = {
    backgroundImage: `url(${sheet.src})`,
    backgroundSize: `${cellCount(sheet) * 100}% 100%`,
    backgroundPosition: cellPosition(sheet, sheet.frames.idle.first),
    '--cell-w': sheet.cellWidth,
    '--cell-h': sheet.cellHeight,
    '--foot': sheet.footLine,
  } as CSSProperties;

  return <div ref={node} className={[styles.figure, className].filter(Boolean).join(' ')} style={style} aria-hidden="true" />;
}
