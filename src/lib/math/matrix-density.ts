export type MatrixDensityResult = {
  rows: number;
  columns: number;
  total: number;
  zero: number;
  nonzero: number;
  density: number;
  sparsity: number;
};

export function calculateMatrixDensity(matrix: readonly (readonly number[])[]): MatrixDensityResult {
  const rows = matrix.length;
  const columns = matrix[0]?.length ?? 0;
  if (!rows || !columns || matrix.some((row) => row.length !== columns)) {
    throw new Error("Enter a rectangular matrix with at least one row and column.");
  }
  const total = rows * columns;
  const nonzero = matrix.flat().filter((value) => value !== 0).length;
  const zero = total - nonzero;
  return { rows, columns, total, zero, nonzero, density: nonzero / total, sparsity: zero / total };
}

export function parseMatrix(input: string): number[][] {
  const lines = input.trim().split(/\r?\n/).filter(Boolean);
  if (!lines.length) throw new Error("Enter a matrix before calculating.");
  const matrix = lines.map((line) => {
    const values = line.trim().split(/[\s,]+/).filter(Boolean);
    if (!values.length || values.some((value) => !Number.isFinite(Number(value)))) {
      throw new Error("Use only valid numbers separated by spaces or commas.");
    }
    return values.map(Number);
  });
  return matrix;
}
