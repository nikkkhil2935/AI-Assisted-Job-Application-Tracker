// Quoting alone does not prevent spreadsheet formula execution.
export const toCsvValue = (value: string): string => {
  const safe = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replace(/"/g, '""') + '"';
};
