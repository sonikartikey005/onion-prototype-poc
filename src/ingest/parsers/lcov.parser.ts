type FileCov = {
  filePath: string;
  linesTotal: number;
  linesCovered: number;
};

export function parseLcov(text: string): FileCov[] {
  const lines = text.split(/\r?\n/);
  const files: FileCov[] = [];

  let current: FileCov | null = null;
  let total = 0;
  let covered = 0;

  for (const line of lines) {
    if (line.startsWith('SF:')) {
      if (current) {
        current.linesTotal = total;
        current.linesCovered = covered;
        files.push(current);
      }
      current = {
        filePath: line.slice(3).trim(),
        linesTotal: 0,
        linesCovered: 0,
      };
      total = 0;
      covered = 0;
    } else if (line.startsWith('DA:')) {
      // DA:<lineNumber>,<hitCount>
      const parts = line.slice(3).split(',');
      const hit = Number(parts[1] || 0);
      total += 1;
      if (hit > 0) covered += 1;
    } else if (line === 'end_of_record') {
      // handled when next SF arrives or at end
    }
  }

  if (current) {
    current.linesTotal = total;
    current.linesCovered = covered;
    files.push(current);
  }

  return files;
}
