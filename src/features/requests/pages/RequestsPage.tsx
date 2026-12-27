import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import {
  ErrorNote,
  Field,
  ModuleHeader,
  StatusPill,
  Tabs,
} from "@/components/module";
import PageState from "@/components/PageState";
import { useMyUnits } from "@/features/organizations/hooks/useOrganizationUnits";
import { useAction } from "@/hooks/useAction";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";
import { formatUserFacingError } from "@/utils/errorUtils";

import {
  answerRequest,
  createRequest,
  getRequests,
  type RequestAction,
  type RequestBox,
  type RequestKind,
  type StaffRequest,
} from "../api";

const KINDS: Record<RequestKind, string> = {
  leave: "Leave",
  purchase: "Purchase",
  other: "Other",
};

const STATUSES = {
  waiting: { label: "Waiting", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
} as const;

const STEPS: Record<string, string> = {
  asked: "asked",
  approved: "approved",
  rejected: "rejected",
  sent_up: "sent it one level up",
  cancelled: "cancelled",
};

const day = (value: string) => dayjs(value).format("D MMM YYYY");

function NewRequest({
  organizationId,
  onDone,
}: {
  organizationId: string;
  onDone: () => void;
}) {
  const [kind, setKind] = useState<RequestKind>("leave");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [startsOn, setStartsOn] = useState("");
  const [endsOn, setEndsOn] = useState("");
  const [amount, setAmount] = useState("");
  const save = useAction(
    () =>
      createRequest(organizationId, {
        kind,
        title,
        details: details.trim() || null,
        starts_on: (kind !== "purchase" && startsOn) || null,
        ends_on: (kind !== "purchase" && endsOn) || null,
        amount: (kind !== "leave" && amount) || null,
      }),
    ["staff-requests"],
    "This request could not be sent.",
  );
  return (
    <form
      className="cybrez-card cybrez-module-panel cybrez-module-form"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(undefined, { onSuccess: onDone });
      }}
    >
      <h2>New request</h2>
      <Field label="What for">
        <select
          className="cybrez-select"
          value={kind}
          onChange={(event) => setKind(event.target.value as RequestKind)}
        >
          {Object.entries(KINDS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Title">
        <input
          className="cybrez-input"
          value={title}
          maxLength={160}
          required
          placeholder={kind === "purchase" ? "New printer" : "Annual leave"}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>
      {kind !== "purchase" && (
        <div className="cybrez-two-columns">
          <Field label={kind === "leave" ? "First day" : "First day (optional)"}>
            <input
              className="cybrez-input"
              type="date"
              value={startsOn}
              required={kind === "leave"}
              onChange={(event) => setStartsOn(event.target.value)}
            />
          </Field>
          <Field label={kind === "leave" ? "Last day" : "Last day (optional)"}>
            <input
              className="cybrez-input"
              type="date"
              value={endsOn}
              min={startsOn}
              required={kind === "leave"}
              onChange={(event) => setEndsOn(event.target.value)}
            />
          </Field>
        </div>
      )}
      {kind !== "leave" && (
        <Field label="Amount (optional, only for information)">
          <input
            className="cybrez-input"
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </Field>
      )}
      <Field label="Details (optional)">
        <textarea
          className="cybrez-textarea"
          rows={4}
          maxLength={5000}
          value={details}
          onChange={(event) => setDetails(event.target.value)}
        />
      </Field>
      <ErrorNote message={save.message} />
      <div className="cybrez-module-actions">
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={!title.trim() || save.isPending}
        >
          {save.isPending ? "Sending..." : "Send request"}
        </button>
        <button
          type="button"
          className="cybrez-button cybrez-button-ghost"
          onClick={onDone}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function RequestCard({
  organizationId,
  request,
}: {
  organizationId: string;
  request: StaffRequest;
}) {
  const [note, setNote] = useState("");
  const answer = useAction(
    (action: RequestAction) =>
      answerRequest(
        organizationId,
        request.public_id,
        action,
        note.trim() || null,
      ),
    ["staff-requests"],
    "This could not be saved.",
  );
  const status = STATUSES[request.status];
  return (
    <li>
      <div>
        <strong>{request.title}</strong>
        <span className="cybrez-muted">
          {[
            KINDS[request.kind],
            request.requester_name,
            request.unit_name,
            request.starts_on &&
              (request.ends_on && request.ends_on !== request.starts_on
                ? `${day(request.starts_on)} to ${day(request.ends_on)}`
                : day(request.starts_on)),
            request.amount && Number(request.amount).toLocaleString(),
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        {request.details && (
          <p className="cybrez-module-text">{request.details}</p>
        )}
        {request.waiting_for.length > 0 && (
          <span className="cybrez-muted">
            Waiting for {request.waiting_for.join(", ")}
          </span>
        )}
      </div>
      <StatusPill tone={status.tone}>{status.label}</StatusPill>
      <div className="cybrez-delivery-extra">
        <details>
          <summary>History</summary>
          <ol className="cybrez-history">
            {request.events.map((event) => (
              <li key={`${event.created_at}${event.action}`}>
                {event.actor_name} {STEPS[event.action] ?? event.action}
                {event.note && <>: “{event.note}”</>}{" "}
                <time dateTime={event.created_at}>
                  {dayjs(event.created_at).format("D MMM, HH:mm")}
                </time>
              </li>
            ))}
          </ol>
        </details>
        {request.can_decide && (
          <Field label="Note (needed when you reject)">
            <input
              className="cybrez-input"
              value={note}
              maxLength={1000}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
        )}
        <ErrorNote message={answer.message} />
        {(request.can_decide || request.can_cancel) && (
          <div className="cybrez-module-actions">
            {request.can_decide && (
              <>
                <button
                  type="button"
                  className="cybrez-button cybrez-button-primary"
                  disabled={answer.isPending}
                  onClick={() => answer.mutate("approve")}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="cybrez-button cybrez-button-secondary"
                  disabled={answer.isPending || !note.trim()}
                  onClick={() => answer.mutate("reject")}
                >
                  Reject
                </button>
              </>
            )}
            {request.can_send_up && (
              <button
                type="button"
                className="cybrez-button cybrez-button-ghost"
                disabled={answer.isPending}
                onClick={() => answer.mutate("send-up")}
              >
                Send one level up
              </button>
            )}
            {request.can_cancel && (
              <button
                type="button"
                className="cybrez-button cybrez-button-ghost"
                disabled={answer.isPending}
                onClick={() => answer.mutate("cancel")}
              >
                Cancel my request
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export default function RequestsPage() {
  const organizationId = useParams().organizationId!;
  const { organization, can, role, isLoading, error } =
    useOrganizationPage(organizationId);
  const mine = useMyUnits(organizationId, can("viewer"));
  const [chosen, setChosen] = useState<RequestBox | null>(null);
  const [adding, setAdding] = useState(false);
  const box = chosen ?? (mine.isLeader ? "waiting" : "mine");
  const requests = useQuery({
    queryKey: ["staff-requests", organizationId, box],
    queryFn: () => getRequests(organizationId, box),
    enabled: can("viewer") && !mine.isLoading,
  });

  return (
    <PageState loading={isLoading || mine.isLoading} error={error}>
      <div className="cybrez-page cybrez-module">
        <ModuleHeader
          badge={organization?.name ?? "Organization"}
          title="Requests"
          action={
            can("viewer") && role !== "owner" ? (
              <button
                type="button"
                className="cybrez-button cybrez-button-primary"
                onClick={() => setAdding(!adding)}
              >
                {adding ? "Close" : "New request"}
              </button>
            ) : undefined
          }
        >
          Ask for leave, a purchase or something else. It goes to the head of
          your department.
        </ModuleHeader>
        {role === "student" ? (
          <p className="cybrez-muted">Requests are for people who work here.</p>
        ) : (
          <>
            {adding && (
              <NewRequest
                organizationId={organizationId}
                onDone={() => {
                  setAdding(false);
                  setChosen("mine");
                }}
              />
            )}
            {mine.isLeader && (
              <Tabs<RequestBox>
                label="Requests"
                tabs={[
                  { key: "waiting", label: "Waiting for me" },
                  { key: "mine", label: "My requests" },
                  { key: "all", label: "All" },
                ]}
                active={box}
                onChange={setChosen}
              />
            )}
            <ErrorNote
              message={
                requests.error ? formatUserFacingError(requests.error) : null
              }
            />
            {requests.isLoading && <p className="cybrez-muted">Loading...</p>}
            {requests.data?.length === 0 && (
              <p className="cybrez-muted">
                {box === "waiting"
                  ? "Nothing is waiting for you."
                  : "No requests yet."}
              </p>
            )}
            <ul className="cybrez-module-list">
              {requests.data?.map((request) => (
                <RequestCard
                  key={request.public_id}
                  organizationId={organizationId}
                  request={request}
                />
              ))}
            </ul>
          </>
        )}
      </div>
    </PageState>
  );
}
