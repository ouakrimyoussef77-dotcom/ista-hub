export function exportToCSV(
  data: Record<string, unknown>[],
  filename: string
): void {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers.map((h) => {
        const val = row[h];
        const str = val == null ? "" : String(val);
        return `"${str.replace(/"/g, '""')}"`;
      }).join(",")
    ),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function printElement(elementId: string): void {
  const element = document.getElementById(elementId);
  if (!element) return;

  const originalContents = document.body.innerHTML;
  const printContents = element.innerHTML;

  document.body.innerHTML = `
    <div style="padding: 40px; font-family: system-ui, sans-serif;">
      ${printContents}
    </div>
  `;

  window.print();
  document.body.innerHTML = originalContents;
  window.location.reload();
}
