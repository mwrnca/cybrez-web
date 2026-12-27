import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field, ModuleHeader } from "@/components/module";
import PageState from "@/components/PageState";
import {
  deleteAnnouncement,
  getAnnouncements,
  saveAnnouncement,
  type Announcement,
} from "@/features/shared-core/api";
import { useAction } from "@/hooks/useAction";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";
import { formatMoment } from "@/utils/dates";

export default function AnnouncementsPage() {
  const organizationId = useParams().organizationId!;
  const { organization, can, isLoading, error } =
    useOrganizationPage(organizationId);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const announcements = useQuery({
    queryKey: ["announcements", organizationId],
    queryFn: () => getAnnouncements(organizationId),
  });
  const save = useAction(
    () =>
      saveAnnouncement(organizationId, editing?.public_id ?? null, {
        title,
        body,
      }),
    ["announcements"],
    "Write a title and a message.",
  );
  const remove = useAction(
    (id: string) => deleteAnnouncement(organizationId, id),
    ["announcements"],
    "Unable to delete this announcement.",
  );

  function edit(announcement: Announcement | null) {
    setEditing(announcement);
    setTitle(announcement?.title ?? "");
    setBody(announcement?.body ?? "");
  }

  return (
    <PageState
      loading={isLoading || announcements.isLoading}
      error={error ?? announcements.error}
    >
      <div className="cybrez-page cybrez-module">
        <ModuleHeader badge="Announcements" title={organization?.name}>
          News for everyone in this organization.
        </ModuleHeader>

        {can("admin") && (
          <form
            className="cybrez-card cybrez-module-panel cybrez-module-form"
            onSubmit={(event) => {
              event.preventDefault();
              save.mutate(undefined, { onSuccess: () => edit(null) });
            }}
          >
            <h2>{editing ? "Change announcement" : "New announcement"}</h2>
            <Field label="Title">
              <input
                className="cybrez-input"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={160}
                required
              />
            </Field>
            <Field label="Message">
              <textarea
                className="cybrez-input"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={5000}
                rows={4}
                required
              />
            </Field>
            <ErrorNote message={save.message ?? remove.message} />
            <div className="cybrez-module-actions">
              <button
                className="cybrez-button cybrez-button-primary"
                disabled={save.isPending}
              >
                {save.isPending ? "Saving..." : editing ? "Save" : "Post"}
              </button>
              {editing && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-secondary"
                  onClick={() => edit(null)}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

        {announcements.data?.length === 0 && (
          <p className="cybrez-muted">There are no announcements yet.</p>
        )}
        {announcements.data?.map((announcement) => (
          <article
            key={announcement.public_id}
            className="cybrez-card cybrez-module-panel"
          >
            <h2>{announcement.title}</h2>
            <small className="cybrez-muted">
              {announcement.author_name} · {formatMoment(announcement.created_at)}
            </small>
            <p className="cybrez-module-text">{announcement.body}</p>
            {can("admin") && (
              <div className="cybrez-module-actions">
                <button
                  type="button"
                  className="cybrez-button cybrez-button-secondary"
                  onClick={() => {
                    edit(announcement);
                    window.scrollTo({ top: 0 });
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="cybrez-button cybrez-button-danger"
                  onClick={() => {
                    if (window.confirm("Delete this announcement?")) {
                      remove.mutate(announcement.public_id);
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </PageState>
  );
}
