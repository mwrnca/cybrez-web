import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorNote } from "@/components/module";
import { useAuth } from "@/contexts/useAuth";
import { POSITION_LABELS } from "@/features/organizations/structure";
import { formatUserFacingError } from "@/utils/errorUtils";

import { getInvitationPreview } from "../api/invitationsApi";
import { useAcceptInvitation } from "../hooks";

export default function AcceptInvitationPage() {
  const token = useParams().token!;
  const { authenticated, loading } = useAuth();
  const queryClient = useQueryClient();
  const accept = useAcceptInvitation();
  const preview = useQuery({
    queryKey: ["invitation-preview", token],
    queryFn: () => getInvitationPreview(token),
    retry: false,
  });
  const redirect = `?redirect=${encodeURIComponent(
    `/invitations/accept/${token}`,
  )}`;
  const invitation = preview.data;
  const closed = !!invitation && (invitation.accepted || invitation.expired);

  const signInLinks = (
    <>
      <Link
        to={`/register${redirect}`}
        className="cybrez-button cybrez-button-primary"
      >
        Create an account and join
      </Link>
      <Link
        to={`/login${redirect}`}
        className="cybrez-button cybrez-button-secondary"
      >
        I have an account: sign in
      </Link>
    </>
  );

  return (
    <main className="cybrez-accept">
      <div className="cybrez-card cybrez-module-panel">
        <span className="cybrez-badge">Invitation</span>
        {loading || preview.isLoading ? (
          <>
            <h1>You are invited</h1>
            <div className="cybrez-loading-indicator" role="status" />
            {!authenticated && !loading && signInLinks}
          </>
        ) : !invitation ? (
          <>
            <h1>This invitation cannot be opened</h1>
            <ErrorNote
              message={formatUserFacingError(
                preview.error,
                "The link is wrong or was cancelled. Ask for a new one.",
              )}
            />
          </>
        ) : (
          <>
            <h1>Join {invitation.organization_name}</h1>
            <dl className="cybrez-facts">
              {invitation.unit_name && (
                <div>
                  <dt>Department</dt>
                  <dd>{invitation.unit_name}</dd>
                </div>
              )}
              <div>
                <dt>As</dt>
                <dd>
                  {invitation.role === "student"
                    ? "Student"
                    : [
                        invitation.job_title,
                        invitation.unit_name
                          ? POSITION_LABELS[invitation.position]
                          : null,
                      ]
                        .filter(Boolean)
                        .join(", ") || invitation.role}
                </dd>
              </div>
              {invitation.invited_by_name && (
                <div>
                  <dt>Invited by</dt>
                  <dd>{invitation.invited_by_name}</dd>
                </div>
              )}
            </dl>

            {accept.isSuccess ? (
              <>
                <p role="status">
                  You are in.
                  {!accept.data.placed &&
                    " Your department could not be set, so an admin has been told to place you."}
                </p>
                <Link
                  to={`/organizations/${accept.data.organization_id}`}
                  className="cybrez-button cybrez-button-primary"
                >
                  Open {invitation.organization_name}
                </Link>
              </>
            ) : closed ? (
              <>
                <p>
                  {invitation.accepted
                    ? "This invitation was already used."
                    : "This invitation has expired. Ask for a new one."}
                </p>
                <Link
                  to={authenticated ? "/dashboard" : "/login"}
                  className="cybrez-button cybrez-button-secondary"
                >
                  {authenticated ? "Go to the dashboard" : "Sign in"}
                </Link>
              </>
            ) : authenticated ? (
              <>
                <ErrorNote
                  message={
                    accept.error
                      ? formatUserFacingError(
                          accept.error,
                          "The invitation could not be accepted.",
                        )
                      : null
                  }
                />
                <button
                  type="button"
                  className="cybrez-button cybrez-button-primary"
                  disabled={accept.isPending}
                  onClick={() =>
                    accept.mutate(token, {
                      onSuccess: () => queryClient.invalidateQueries(),
                    })
                  }
                >
                  {accept.isPending ? "Joining..." : "Accept and join"}
                </button>
              </>
            ) : (
              signInLinks
            )}
          </>
        )}
      </div>
    </main>
  );
}
