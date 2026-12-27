import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { formatMoment } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";

import { logisticsApi } from "../api";

export default function DeliveryNotes({
  organizationId,
  deliveryId,
  canWrite,
}: {
  organizationId: string;
  deliveryId: string;
  canWrite: boolean;
}) {
  const api = logisticsApi(organizationId);
  const [body, setBody] = useState("");
  const notes = useQuery({
    queryKey: ["logistics-notes", deliveryId],
    queryFn: () => api.notes(deliveryId),
  });
  const add = useAction(
    () => api.addNote(deliveryId, body),
    ["logistics-notes"],
    "Unable to add this note.",
  );
  return (
    <div className="cybrez-delivery-extra">
      {notes.data?.length === 0 && <p className="cybrez-muted">No notes yet.</p>}
      {notes.data?.map((note) => (
        <p key={note.public_id}>
          {note.body}
          <br />
          <span className="cybrez-muted">
            {note.author_name} · {formatMoment(note.created_at)}
          </span>
        </p>
      ))}
      <ErrorNote
        message={
          add.message ?? (notes.error ? formatUserFacingError(notes.error) : null)
        }
      />
      {canWrite && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            add.mutate(undefined, { onSuccess: () => setBody("") });
          }}
        >
          <Field label="New note">
            <input
              className="cybrez-input"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              maxLength={2000}
              required
            />
          </Field>
          <button
            className="cybrez-button cybrez-button-secondary"
            disabled={add.isPending}
          >
            Add note
          </button>
        </form>
      )}
    </div>
  );
}
