import {
  DoorWidth,
  OpeningAlign,
  OpeningMode,
  OpeningRect,
  WallConfig,
  WindowPreset,
} from '../types/lego';

export function parseWindowPreset(preset: WindowPreset): { width: number; height: number } {
  switch (preset) {
    case '2x3':
      return { width: 2, height: 3 };
    case '4x4':
      return { width: 4, height: 4 };
    case '4x3':
    default:
      return { width: 4, height: 3 };
  }
}

export function getEffectiveDoorHeight(wallHeight: number, requestedDoorHeight = 6): number {
  // Always keep at least 1 brick course of solid lintel above the door
  return Math.max(4, Math.min(requestedDoorHeight, wallHeight - 1));
}

export function getEffectiveWindowGeometry(
  wallHeight: number,
  preset: WindowPreset,
  requestedSill: number
): { width: number; height: number; sill: number } {
  const base = parseWindowPreset(preset);
  // Guarantee at least 1 brick sill below and at least 1 brick lintel above
  const maxWinHeight = Math.max(2, wallHeight - 2);
  const height = Math.min(base.height, maxWinHeight);
  const maxSill = Math.max(1, wallHeight - 1 - height);
  const sill = Math.max(1, Math.min(requestedSill, maxSill));
  return { width: base.width, height, sill };
}

export function getMinWidthForMode(
  mode: OpeningMode,
  doorWidth: DoorWidth,
  windowPreset: WindowPreset
): number {
  const win = parseWindowPreset(windowPreset);
  switch (mode) {
    case 'none':
      return 6;
    case 'single_door':
      return Math.max(6, doorWidth + 2);
    case 'single_window':
      return Math.max(6, win.width + 2);
    case 'double_window':
      return 10;
    case 'door_and_window':
      return 10;
  }
}

function alignSingleOpening(wallWidth: number, openingWidth: number, align: OpeningAlign): number {
  const minCol = 1;
  const maxCol = wallWidth - openingWidth - 1;
  if (maxCol <= minCol) return minCol;

  const centerCol = Math.floor((wallWidth - openingWidth) / 2);
  if (align === 'center') return centerCol;

  const edgeInset = wallWidth >= openingWidth + 4 ? 2 : 1;
  if (align === 'left') {
    return Math.max(minCol, Math.min(edgeInset, maxCol));
  }
  return Math.max(minCol, Math.min(wallWidth - openingWidth - edgeInset, maxCol));
}

export interface PlannedOpenings {
  openings: OpeningRect[];
  warningKey?: string;
}

export function planOpenings(config: WallConfig): PlannedOpenings {
  const { width: W, height: H, openingMode, openingAlign, doorWidth, doorHeight, windowPreset, windowSillBricks } =
    config;

  if (openingMode === 'none') {
    return { openings: [] };
  }

  const effDoorH = getEffectiveDoorHeight(H, doorHeight);
  const effWin = getEffectiveWindowGeometry(H, windowPreset, windowSillBricks);

  if (openingMode === 'single_door') {
    const effDoorW = Math.min(doorWidth, W - 2);
    const colStart = alignSingleOpening(W, effDoorW, openingAlign);
    return {
      openings: [
        {
          id: 'door-1',
          kind: 'door',
          colStart,
          colEnd: colStart + effDoorW,
          brickStart: 0,
          brickEnd: effDoorH,
          widthStuds: effDoorW,
          heightBricks: effDoorH,
        },
      ],
    };
  }

  if (openingMode === 'single_window') {
    const effWinW = Math.min(effWin.width, W - 2);
    const colStart = alignSingleOpening(W, effWinW, openingAlign);
    return {
      openings: [
        {
          id: 'window-1',
          kind: 'window',
          colStart,
          colEnd: colStart + effWinW,
          brickStart: effWin.sill,
          brickEnd: effWin.sill + effWin.height,
          widthStuds: effWinW,
          heightBricks: effWin.height,
        },
      ],
    };
  }

  if (openingMode === 'double_window') {
    if (W < 10) {
      // Fallback to single centered window with warning
      const effWinW = Math.min(effWin.width, W - 2);
      const colStart = alignSingleOpening(W, effWinW, 'center');
      return {
        openings: [
          {
            id: 'window-1',
            kind: 'window',
            colStart,
            colEnd: colStart + effWinW,
            brickStart: effWin.sill,
            brickEnd: effWin.sill + effWin.height,
            widthStuds: effWinW,
            heightBricks: effWin.height,
          },
        ],
        warningKey: 'controls.openingWidthWarning',
      };
    }

    // Adapt window width to 2 studs if 4+4 doesn't fit with margins & center pillar (W=10 -> 1+2+4+2+1 or 2+2+2+2+2)
    const eachWinW = W >= effWin.width * 2 + 3 ? effWin.width : 2;
    const totalRemaining = W - eachWinW * 2;
    const sideMargin = Math.max(1, Math.floor(totalRemaining / 3));
    const leftStart = sideMargin;
    const rightStart = W - sideMargin - eachWinW;

    return {
      openings: [
        {
          id: 'window-1',
          kind: 'window',
          colStart: leftStart,
          colEnd: leftStart + eachWinW,
          brickStart: effWin.sill,
          brickEnd: effWin.sill + effWin.height,
          widthStuds: eachWinW,
          heightBricks: effWin.height,
        },
        {
          id: 'window-2',
          kind: 'window',
          colStart: rightStart,
          colEnd: rightStart + eachWinW,
          brickStart: effWin.sill,
          brickEnd: effWin.sill + effWin.height,
          widthStuds: eachWinW,
          heightBricks: effWin.height,
        },
      ],
    };
  }

  // door_and_window
  if (W < 10) {
    const effDoorW = Math.min(doorWidth, W - 2);
    const colStart = alignSingleOpening(W, effDoorW, 'center');
    return {
      openings: [
        {
          id: 'door-1',
          kind: 'door',
          colStart,
          colEnd: colStart + effDoorW,
          brickStart: 0,
          brickEnd: effDoorH,
          widthStuds: effDoorW,
          heightBricks: effDoorH,
        },
      ],
      warningKey: 'controls.openingWidthWarning',
    };
  }

  let effDoorW: number = doorWidth;
  let effWinW: number = effWin.width;
  // Need left(>=1) + door + pillar(>=1) + window + right(>=1) <= W
  if (effDoorW + effWinW + 3 > W) {
    // Prefer narrowing window to 2 studs first (keeps standard 4-stud door)
    effWinW = 2;
    if (effDoorW + effWinW + 3 > W) {
      effDoorW = 2;
    }
  }

  const remaining = W - effDoorW - effWinW;
  const leftMargin = Math.max(1, Math.floor(remaining / 3));
  const rightMargin = Math.max(1, Math.floor(remaining / 3));

  const doorOnRight = openingAlign === 'right';
  const doorCol = doorOnRight ? W - rightMargin - effDoorW : leftMargin;
  const winCol = doorOnRight ? leftMargin : W - rightMargin - effWinW;

  const doorRect: OpeningRect = {
    id: 'door-1',
    kind: 'door',
    colStart: doorCol,
    colEnd: doorCol + effDoorW,
    brickStart: 0,
    brickEnd: effDoorH,
    widthStuds: effDoorW,
    heightBricks: effDoorH,
  };

  const winRect: OpeningRect = {
    id: 'window-1',
    kind: 'window',
    colStart: winCol,
    colEnd: winCol + effWinW,
    brickStart: effWin.sill,
    brickEnd: effWin.sill + effWin.height,
    widthStuds: effWinW,
    heightBricks: effWin.height,
  };

  return {
    openings: doorOnRight ? [winRect, doorRect] : [doorRect, winRect],
  };
}
