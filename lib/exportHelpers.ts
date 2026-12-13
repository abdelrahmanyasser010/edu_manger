// ============================================================
//  EduBridge — Shared Export (UTF-8 BOM CSV), Date & QR Helpers
// ============================================================

/**
 * Triggers a browser download of a UTF-8 BOM CSV file so Arabic
 * headers and rows open cleanly in Microsoft Excel.
 */
export function downloadCsvUtf8Bom(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const escapeCell = (val: string | number): string => {
    const str = String(val ?? "");
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ];

  const bom = "\uFEFF";
  const blob = new Blob([bom + csvLines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Computes integer days remaining from a reference ISO date (default 2026-12-13)
 * to a target expiry ISO date.
 */
export function daysUntilDate(targetIsoDate: string, refIsoDate = "2026-12-13"): number {
  const target = new Date(targetIsoDate).getTime();
  const ref = new Date(refIsoDate).getTime();
  if (!Number.isFinite(target) || !Number.isFinite(ref)) return 0;
  return Math.ceil((target - ref) / (1000 * 60 * 60 * 24));
}

/**
 * Generates a deterministic 21x21 QR-style boolean matrix from any TLV/ZATCA string
 * with standard 7x7 finder patterns in three corners and hashed data modules.
 * Zero external API calls.
 */
export function buildDeterministicQrMatrix(payload: string, size = 21): boolean[][] {
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        reserved[rr][cc] = true;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = inOuter && (onBorder || inCenter);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing strips
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  // Deterministic PRNG seeded from payload bytes
  let seed = 2166136261;
  const src = payload || "ZATCA-EDUBRIDGE";
  for (let i = 0; i < src.length; i++) {
    seed ^= src.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }

  const nextBit = (): boolean => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed & 0x80000000) !== 0;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c]) {
        grid[r][c] = nextBit();
      }
    }
  }

  return grid;
}
