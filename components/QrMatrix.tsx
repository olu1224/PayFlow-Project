import React, { useMemo } from 'react';

interface QrMatrixProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  accentColor?: string;
  className?: string;
}

const QrMatrix: React.FC<QrMatrixProps> = ({
  value,
  size = 180,
  fgColor = '#0A1614',
  bgColor = '#FFFFFF',
  accentColor = '#047857',
  className = '',
}) => {
  const gridSize = 21;

  const matrix = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const cells: boolean[][] = Array.from({ length: gridSize }, () =>
      Array.from({ length: gridSize }, () => false)
    );

    const isFinder = (r: number, c: number) =>
      (r < 7 && c < 7) ||
      (r < 7 && c >= gridSize - 7) ||
      (r >= gridSize - 7 && c < 7);

    const drawFinder = (sr: number, sc: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          cells[sr + r][sc + c] = border || inner;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, gridSize - 7);
    drawFinder(gridSize - 7, 0);

    let seed = hash >>> 0;
    const nextBit = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed & 7) > 2;
    };

    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (isFinder(r, c)) continue;
        if (r === 7 && c < 8) continue;
        if (c === 7 && r < 8) continue;
        if (r === 7 && c >= gridSize - 8) continue;
        if (c === gridSize - 8 && r < 8) continue;
        if (r === gridSize - 8 && c < 8) continue;
        if (c === 7 && r >= gridSize - 8) continue;
        if (r >= 8 && r <= 12 && c >= 8 && c <= 12) continue; // Center emblem
        cells[r][c] = nextBit();
      }
    }

    return cells;
  }, [value]);

  const cellSize = 10;
  const padding = 10;
  const viewBoxSize = gridSize * cellSize + padding * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      className={className}
      role="img"
      aria-label="Zynctra Pro QR Code"
    >
      <rect width={viewBoxSize} height={viewBoxSize} rx="18" fill={bgColor} />
      {matrix.map((row, r) =>
        row.map((filled, c) => {
          if (!filled) return null;
          const isFinderCenter =
            (r >= 2 && r <= 4 && c >= 2 && c <= 4) ||
            (r >= 2 && r <= 4 && c >= gridSize - 5 && c <= gridSize - 3) ||
            (r >= gridSize - 5 && r <= gridSize - 3 && c >= 2 && c <= 4);
          return (
            <rect
              key={`${r}-${c}`}
              x={padding + c * cellSize}
              y={padding + r * cellSize}
              width={cellSize - 0.8}
              height={cellSize - 0.8}
              rx={2.2}
              fill={isFinderCenter ? accentColor : fgColor}
            />
          );
        })
      )}
      {/* Center Zynctra Emblem */}
      <rect
        x={padding + 8 * cellSize - 2}
        y={padding + 8 * cellSize - 2}
        width={5 * cellSize + 4}
        height={5 * cellSize + 4}
        rx="10"
        fill={accentColor}
      />
      <path
        d={`M ${padding + 9.2 * cellSize} ${padding + 9.3 * cellSize} H ${padding + 11.8 * cellSize} L ${padding + 9.2 * cellSize} ${padding + 11.7 * cellSize} H ${padding + 11.8 * cellSize}`}
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
};

export default QrMatrix;
