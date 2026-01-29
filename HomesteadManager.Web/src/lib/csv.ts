export type CsvValue = string | number | boolean | null | undefined;
export type CsvRow = Record<string, CsvValue>;

const escapeValue = (value: CsvValue) => {
  if (value === null || value === undefined) {
    return '';
  }

  const stringValue = String(value);
  const needsQuotes = /[",\n]/.test(stringValue);
  const escaped = stringValue.replace(/"/g, '""');

  return needsQuotes ? `"${escaped}"` : escaped;
};

export const toCsv = (rows: CsvRow[]) => {
  if (rows.length === 0) {
    return '';
  }

  const headers = Object.keys(rows[0]);
  const lines = [headers.join(',')];

  for (const row of rows) {
    const values = headers.map((header) => escapeValue(row[header]));
    lines.push(values.join(','));
  }

  return lines.join('\n');
};

export const downloadCsv = (rows: CsvRow[], filename: string) => {
  const csv = toCsv(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
};
