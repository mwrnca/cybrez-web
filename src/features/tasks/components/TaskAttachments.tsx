import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote } from "@/components/module";
import {
  addAttachment,
  attachmentUrl,
  deleteAttachment,
  getAttachments,
} from "@/features/shared-core/api";
import { useAction } from "@/hooks/useAction";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";
import { formatUserFacingError } from "@/utils/errorUtils";
import { formatSize, saveFile } from "@/utils/files";

const ACCEPT = ".pdf,.docx,.xlsx,.txt,.csv,.jpg,.jpeg,.png,.webp";

export default function TaskAttachments({
  taskId,
  organizationId,
  completed,
}: {
  taskId: string;
  organizationId: string;
  completed: boolean;
}) {
  const { can } = useOrganizationPage(organizationId);
  const input = useRef<HTMLInputElement>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const files = useQuery({
    queryKey: ["task-attachments", taskId],
    queryFn: () => getAttachments(taskId),
  });
  const add = useAction(
    (file: File) => addAttachment(taskId, file),
    ["task-attachments", "task-workspace"],
    "Unable to add this file.",
  );
  const remove = useAction(
    (id: string) => deleteAttachment(taskId, id),
    ["task-attachments", "task-workspace"],
    "Unable to delete this file.",
  );

  async function download(id: string, name: string) {
    setDownloadError(null);
    try {
      await saveFile(attachmentUrl(taskId, id), name);
    } catch (error) {
      setDownloadError(
        formatUserFacingError(error, "Unable to download this file."),
      );
    }
  }

  return (
    <section className="cybrez-work-surface-panel" id="task-files">
      <div className="cybrez-work-surface-panel-header">
        <div>
          <span className="cybrez-work-surface-kicker">Files</span>
          <h3>Attachments</h3>
        </div>
        {can("employee") && !completed && (
          <>
            <input
              ref={input}
              type="file"
              hidden
              accept={ACCEPT}
              aria-label="Choose a file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) add.mutate(file);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              className="cybrez-button cybrez-button-secondary"
              disabled={add.isPending}
              onClick={() => input.current?.click()}
            >
              {add.isPending ? "Uploading..." : "Add file"}
            </button>
          </>
        )}
      </div>
      <ErrorNote
        message={
          add.message ??
          remove.message ??
          downloadError ??
          (files.error ? formatUserFacingError(files.error) : null)
        }
      />
      {files.data?.length === 0 && (
        <p className="cybrez-work-surface-activity-empty">
          No files yet. You can add documents and pictures up to 10 MB.
        </p>
      )}
      {!!files.data?.length && (
        <ul className="cybrez-module-list">
          {files.data.map((file) => (
            <li key={file.public_id}>
              <div>
                <strong>{file.original_filename}</strong>
                <span className="cybrez-muted">
                  {formatSize(file.file_size_bytes)} · {file.uploader_name}
                </span>
              </div>
              <div className="cybrez-module-actions">
                <button
                  type="button"
                  className="cybrez-button cybrez-button-secondary"
                  onClick={() => download(file.public_id, file.original_filename)}
                >
                  Download
                </button>
                {file.can_delete && (
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-danger"
                    onClick={() => {
                      if (window.confirm("Delete this file?")) {
                        remove.mutate(file.public_id);
                      }
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
