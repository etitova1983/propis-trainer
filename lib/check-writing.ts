export function checkWritingCoverage(
  templateCanvas: HTMLCanvasElement | null,
  userCanvas: HTMLCanvasElement | null,
  tolerance: number = 0.65
): { passed: boolean; coverage: number } {
  if (!templateCanvas || !userCanvas) return { passed: false, coverage: 0 };
  const GRID = 24;
  const tGrid = canvasToGrid(templateCanvas, GRID);
  const uGrid = canvasToGrid(userCanvas, GRID);
  let templateCells = 0;
  let coveredCells = 0;
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (!tGrid[y]?.[x]) continue;
      templateCells++;
      // Check this cell and neighbors (tolerance)
      let found = false;
      for (let dy = -1; dy <= 1 && !found; dy++) {
        for (let dx = -1; dx <= 1 && !found; dx++) {
          const ny = y + dy, nx = x + dx;
          if (ny >= 0 && ny < GRID && nx >= 0 && nx < GRID && uGrid[ny]?.[nx]) found = true;
        }
      }
      if (found) coveredCells++;
    }
  }
  const coverage = templateCells > 0 ? coveredCells / templateCells : 0;
  return { passed: coverage >= tolerance, coverage };
}

function canvasToGrid(canvas: HTMLCanvasElement, gridSize: number): boolean[][] {
  const tmp = document.createElement('canvas');
  tmp.width = gridSize;
  tmp.height = gridSize;
  const ctx = tmp.getContext('2d');
  if (!ctx) return Array.from({length: gridSize}, () => Array(gridSize).fill(false));
  ctx.drawImage(canvas, 0, 0, gridSize, gridSize);
  const data = ctx.getImageData(0, 0, gridSize, gridSize);
  const grid: boolean[][] = [];
  for (let y = 0; y < gridSize; y++) {
    grid[y] = [];
    for (let x = 0; x < gridSize; x++) {
      const idx = (y * gridSize + x) * 4;
      grid[y]![x] = (data?.data?.[idx + 3] ?? 0) > 40;
    }
  }
  return grid;
}
