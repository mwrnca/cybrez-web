import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import { useOrganizations } from "@/features/organizations/hooks";
import { getRecipients, messageMember } from "@/features/shared-core/api";
import { useAction } from "@/hooks/useAction";
import { useOrganization } from "@/hooks/useOrganization";
import { formatUserFacingError } from "@/utils/errorUtils";

export default function NewMessageForm({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { organization } = useOrganization();
  const { data: organizations = [] } = useOrganizations();
  const [chosen, setChosen] = useState(organization?.public_id ?? "");
  const [recipient, setRecipient] = useState("");
  const [body, setBody] = useState("");
  const organizationId =
    organizations.find((item) => item.public_id === chosen)?.public_id ??
    organizations[0]?.public_id ??
    "";
  const recipients = useQuery({
    queryKey: ["message-recipients", organizationId],
    queryFn: () => getRecipients(organizationId),
    enabled: !!organizationId,
  });
  const send = useAction(
    () => messageMember(organizationId, { recipient_id: recipient, body }),
    ["conversations", "conversation-messages"],
    "Unable to send this message.",
  );

  if (!organizations.length) {
    return (
      <p className="cybrez-muted">
        Join an organization first. Then you can write to its members.
      </p>
    );
  }
  return (
    <form
      className="cybrez-card cybrez-module-panel cybrez-module-form"
      onSubmit={(event) => {
        event.preventDefault();
        send.mutate(undefined, {
          onSuccess: (conversation) => {
            onClose();
            navigate(`/messages/${conversation.public_id}`);
          },
        });
      }}
    >
      <h2>New message</h2>
      <Field label="Organization">
        <select
          className="cybrez-select"
          value={organizationId}
          onChange={(event) => {
            setChosen(event.target.value);
            setRecipient("");
          }}
        >
          {organizations.map((item) => (
            <option key={item.public_id} value={item.public_id}>
              {item.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="To">
        <select
          className="cybrez-select"
          value={recipient}
          onChange={(event) => setRecipient(event.target.value)}
          required
        >
          <option value="">Choose a person</option>
          {recipients.data?.map((person) => (
            <option key={person.user_id} value={person.user_id}>
              {person.full_name} ({person.role})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Message">
        <textarea
          className="cybrez-textarea"
          rows={3}
          maxLength={4000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          required
        />
      </Field>
      <ErrorNote
        message={
          send.message ??
          (recipients.error ? formatUserFacingError(recipients.error) : null)
        }
      />
      <div className="cybrez-module-actions">
        <button
          className="cybrez-button cybrez-button-primary"
          disabled={send.isPending || !recipient || !body.trim()}
        >
          {send.isPending ? "Sending..." : "Send"}
        </button>
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
