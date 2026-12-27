import api from "@/lib/axios";

export const MULTIPART = {
  // The shared client defaults to JSON, which would drop the file.
  headers: { "Content-Type": "multipart/form-data" },
};

export async function saveFile(url: string, filename: string): Promise<void> {
  const response = await api.get<Blob>(url, { responseType: "blob" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(response.data);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function formatSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
