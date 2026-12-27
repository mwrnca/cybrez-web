import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import PageState from "@/components/PageState";
import { useAuth } from "@/contexts/useAuth";
import {
  getOrganization,
  updateOrganization,
} from "@/features/organizations/api/organizationsApi";
import { useMembers } from "@/features/memberships/hooks";
import { ErrorNote, Tabs } from "@/components/module";
import { useMyUnits } from "@/features/organizations/hooks/useOrganizationUnits";
import { useAction } from "@/hooks/useAction";
import { useOrganization } from "@/hooks/useOrganization";
import { formatUserFacingError } from "@/utils/errorUtils";
import EventForm from "../components/EventForm";
import AiPolicyPanel from "../components/AiPolicyPanel";
import AssignmentsPanel from "../components/AssignmentsPanel";
import CoursesTab from "../components/CoursesTab";
import ProgrammesTab from "../components/ProgrammesTab";
import RegistrationsTab from "../components/RegistrationsTab";
import StudentHome from "../components/StudentHome";
import StudentsTab from "../components/StudentsTab";
import TermsTab from "../components/TermsTab";
import ScheduleForm from "../components/ScheduleForm";
import WeeklyTimetable from "../components/WeeklyTimetable";
import {
  createSchoolSchedule,
  createSchoolEvent,
  createSchoolRoom,
  getSchoolCourses,
  getSchoolEvents,
  getSchoolRooms,
  getSchoolSchedules,
  updateSchoolSchedule,
  updateSchoolEvent,
  updateSchoolRoom,
  type SchoolEvent,
  type SchoolEventPayload,
  type SchoolRoom,
  type SchoolSchedule,
  type SchoolSchedulePayload,
} from "../api/schoolApi";
import { studentsApi } from "../api/studentsApi";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

type Tab =
  | "courses"
  | "programmes"
  | "students"
  | "registrations"
  | "terms"
  | "rooms"
  | "schedule"
  | "timetable"
  | "events"
  | "assignments"
  | "ai-policy";

export default function SchoolPage() {
  const { organizationId } = useParams();
  const { setOrganization } = useOrganization();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>("courses");
  const [roomName, setRoomName] = useState("");
  const [editingRoom, setEditingRoom] = useState<SchoolRoom | null>(null);
  const [editingSchedule, setEditingSchedule] =
    useState<SchoolSchedule | null>(null);
  const [editingEvent, setEditingEvent] = useState<SchoolEvent | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const {
    data: organization,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["organization", organizationId],
    queryFn: () => getOrganization(organizationId!),
    enabled: !!organizationId,
  });

  const eventsQuery = useQuery({
    queryKey: ["school-events", organizationId],
    queryFn: () => getSchoolEvents(organizationId!),
    enabled: organization?.organization_type === "school",
  });
  const roomsQuery = useQuery({
    queryKey: ["school-rooms", organizationId],
    queryFn: () => getSchoolRooms(organizationId!),
    enabled: organization?.organization_type === "school",
  });
  const coursesQuery = useQuery({
    queryKey: ["school-courses", organizationId],
    queryFn: () => getSchoolCourses(organizationId!),
    enabled: organization?.organization_type === "school",
  });
  const schedulesQuery = useQuery({
    queryKey: ["school-schedules", organizationId, user?.public_id],
    queryFn: () => getSchoolSchedules(organizationId!),
    enabled: organization?.organization_type === "school",
  });
  const membersQuery = useMembers(
    organization?.organization_type === "school" ? organizationId! : "",
  );

  const myRole = membersQuery.data?.find(
    (member) => member.user_id === user?.public_id,
  )?.role;
  const canManage = myRole === "owner" || myRole === "admin";
  const isStudent = myRole === "student";
  const level = organization?.school_level ?? null;
  const isHigher = level === "higher";
  const mine = useMyUnits(
    organizationId ?? "",
    organization?.organization_type === "school" && !!myRole && !isStudent,
  );
  const leads = !!mine.access?.managed_unit_ids.length;
  const canAdmit = leads || mine.runs("registry");
  const termsQuery = useQuery({
    queryKey: ["school-terms", organizationId],
    queryFn: () => studentsApi(organizationId!).terms(),
    enabled: organization?.organization_type === "school" && canManage,
  });

  useEffect(() => {
    if (!organization || organization.organization_type !== "school") {
      return;
    }
    setOrganization({
      public_id: organization.public_id,
      name: organization.name,
      organization_type: organization.organization_type,
    });
  }, [organization, setOrganization]);

  const invalidateRooms = () =>
    queryClient.invalidateQueries({
      queryKey: ["school-rooms", organizationId],
    });
  const invalidateSchedules = () =>
    queryClient.invalidateQueries({
      queryKey: ["school-schedules", organizationId],
    });
  const invalidateEvents = () =>
    queryClient.invalidateQueries({
      queryKey: ["school-events", organizationId],
    });

  const chooseLevel = useAction(
    (school_level: "higher" | "basic") =>
      updateOrganization(organizationId!, { school_level }),
    ["organization"],
    "This could not be saved.",
  );

  const saveEvent = useMutation({
    mutationFn: (data: SchoolEventPayload) =>
      editingEvent
        ? updateSchoolEvent(
            organizationId!,
            editingEvent.public_id,
            data,
          )
        : createSchoolEvent(organizationId!, data),
    onSuccess: async () => {
      await invalidateEvents();
      setEditingEvent(null);
      setActionError(null);
    },
    onError: (error) =>
      setActionError(formatUserFacingError(error, "Unable to save this event.")),
  });

  const saveRoom = useMutation({
    mutationFn: () =>
      editingRoom
        ? updateSchoolRoom(organizationId!, editingRoom.public_id, {
            name: roomName,
          })
        : createSchoolRoom(organizationId!, { name: roomName }),
    onSuccess: async () => {
      await invalidateRooms();
      setRoomName("");
      setEditingRoom(null);
      setActionError(null);
    },
    onError: (error) =>
      setActionError(formatUserFacingError(error, "Unable to save this room.")),
  });

  const saveSchedule = useMutation({
    mutationFn: (data: SchoolSchedulePayload) =>
      editingSchedule
        ? updateSchoolSchedule(
            organizationId!,
            editingSchedule.public_id,
            data,
          )
        : createSchoolSchedule(organizationId!, data),
    onSuccess: async () => {
      await invalidateSchedules();
      setEditingSchedule(null);
      setActionError(null);
    },
    onError: (error) =>
      setActionError(
        formatUserFacingError(error, "Unable to save this class schedule."),
      ),
  });

  if (organization && organization.organization_type !== "school") {
    return <Navigate to={`/organizations/${organizationId}`} replace />;
  }

  if (isStudent) {
    return (
      <PageState
        loading={isLoading}
        error={isError ? error : undefined}
        empty={!organization}
        loadingMessage="Loading school..."
        emptyMessage="School not found."
      >
        <div className="cybrez-page cybrez-module">
          <header className="cybrez-page-header">
            <div>
              <span className="cybrez-badge">School</span>
              <h1>My studies</h1>
              <p>{organization?.name}</p>
            </div>
          </header>
          <StudentHome
            organizationId={organizationId!}
            canRegister={isHigher}
          />
          {coursesQuery.isLoading || schedulesQuery.isLoading ? (
            <p role="status">Loading your courses and schedule...</p>
          ) : coursesQuery.isError || schedulesQuery.isError ? (
            <p className="cybrez-service-error" role="alert">
              Unable to load your courses or schedule.
            </p>
          ) : (
            <>
              <section className="cybrez-card" style={{ padding: "1.25rem" }}>
                <h2>My weekly timetable</h2>
                <WeeklyTimetable
                  schedules={schedulesQuery.data ?? []}
                  showLecturers={false}
                  emptyMessage="There are no classes in your timetable yet."
                />
              </section>
              <section className="cybrez-card" style={{ padding: "1.25rem" }}>
                <h2>Upcoming school events</h2>
                {eventsQuery.isLoading ? (
                  <p>Loading events...</p>
                ) : eventsQuery.isError ? (
                  <p className="cybrez-service-error" role="alert">
                    Unable to load upcoming events.
                  </p>
                ) : eventsQuery.data?.length ? (
                  <ul>
                    {eventsQuery.data.map((event) => (
                      <li key={event.public_id}>
                        {event.event_date} {event.event_time.slice(0, 5)} —{" "}
                        {event.title} ({event.place})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>There are no upcoming events.</p>
                )}
              </section>
              <AssignmentsPanel
                organizationId={organizationId!}
                courses={coursesQuery.data ?? []}
                student
                canManage={false}
                userId={user?.public_id}
              />
            </>
          )}
        </div>
      </PageState>
    );
  }

  function editRoom(room: SchoolRoom) {
    setActiveTab("rooms");
    setEditingRoom(room);
    setRoomName(room.name);
    setActionError(null);
  }

  function editSchedule(schedule: SchoolSchedule) {
    setActiveTab("schedule");
    setEditingSchedule(schedule);
    setActionError(null);
  }

  function editEvent(event: SchoolEvent) {
    setActiveTab("events");
    setEditingEvent(event);
    setActionError(null);
  }

  function cancelEdit() {
    setEditingRoom(null);
    setRoomName("");
    setEditingSchedule(null);
    setEditingEvent(null);
    setActionError(null);
  }

  return (
    <PageState
      loading={isLoading}
      error={isError ? error : undefined}
      empty={!organization}
      loadingMessage="Loading school..."
      emptyMessage="School not found."
    >
      <div className="cybrez-page cybrez-module">
        <header className="cybrez-page-header">
          <div>
            <span className="cybrez-badge">School</span>
            <h1>{organization?.name}</h1>
            <p>
              Courses, students, timetable and events.
            </p>
          </div>
        </header>

        {canManage && !level && (
          <section className="cybrez-card cybrez-module-panel">
            <h2>What kind of school is this?</h2>
            <p className="cybrez-muted">
              This turns on programmes and course registration, or classes.
            </p>
            <ErrorNote message={chooseLevel.message} />
            <div className="cybrez-module-actions">
              {(
                [
                  ["higher", "University or college"],
                  ["basic", "Primary or secondary school"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className="cybrez-button cybrez-button-secondary"
                  disabled={chooseLevel.isPending}
                  onClick={() => chooseLevel.mutate(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
        )}
        <Tabs<Tab>
          label="School"
          tabs={[
            { key: "courses", label: "Courses" },
            ...(canAdmit
              ? [{ key: "students" as const, label: "Students" }]
              : []),
            ...(isHigher
              ? [
                  { key: "programmes" as const, label: "Programmes" },
                  ...(mine.isLeader
                    ? [{ key: "registrations" as const, label: "Registrations" }]
                    : []),
                ]
              : []),
            {
              key: "terms",
              label: isHigher || !level ? "Semesters" : "Terms",
            },
            { key: "timetable", label: "Weekly timetable" },
            { key: "schedule", label: "Class schedule" },
            { key: "rooms", label: "Rooms" },
            { key: "events", label: "Events" },
            { key: "assignments", label: "Assignments" },
            { key: "ai-policy", label: "AI policy" },
          ]}
          active={activeTab}
          onChange={(tab) => {
            setActiveTab(tab);
            cancelEdit();
          }}
        />

        {membersQuery.isError && (
          <p className="cybrez-service-error" role="alert">
            Unable to load school members.
          </p>
        )}
        {actionError && (
          <p className="cybrez-service-error" role="alert">
            {actionError}
          </p>
        )}

        {activeTab === "rooms" && (
          <section className="cybrez-card" style={{ padding: "1.25rem" }}>
            <h2>Rooms</h2>
            {canManage && (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  saveRoom.mutate();
                }}
                style={{ display: "flex", gap: "0.75rem", margin: "1rem 0" }}
              >
                <input
                  className="cybrez-input"
                  aria-label="Room name"
                  placeholder="Room name"
                  value={roomName}
                  onChange={(event) => setRoomName(event.target.value)}
                  maxLength={120}
                  required
                />
                <button
                  className="cybrez-button cybrez-button-primary"
                  type="submit"
                  disabled={saveRoom.isPending}
                >
                  {editingRoom ? "Save room" : "Add room"}
                </button>
                {editingRoom && (
                  <button
                    className="cybrez-button cybrez-button-secondary"
                    type="button"
                    onClick={cancelEdit}
                  >
                    Cancel
                  </button>
                )}
              </form>
            )}
            {roomsQuery.isLoading ? (
              <p>Loading rooms...</p>
            ) : roomsQuery.isError ? (
              <p className="cybrez-service-error" role="alert">Unable to load rooms.</p>
            ) : roomsQuery.data?.length ? (
              <ul>
                {roomsQuery.data.map((room) => (
                  <li key={room.public_id} style={{ margin: "0.75rem 0" }}>
                    {room.name}
                    {canManage && (
                      <button
                        type="button"
                        className="cybrez-button cybrez-button-ghost"
                        onClick={() => editRoom(room)}
                      >
                        Edit
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No rooms have been added.</p>
            )}
          </section>
        )}

        {activeTab === "students" && canAdmit && (
          <StudentsTab
            organizationId={organizationId!}
            isHigher={isHigher || !level}
          />
        )}

        {activeTab === "programmes" && (
          <ProgrammesTab
            organizationId={organizationId!}
            courses={coursesQuery.data ?? []}
            canCreate={canManage || leads}
          />
        )}

        {activeTab === "registrations" && (
          <RegistrationsTab organizationId={organizationId!} />
        )}

        {activeTab === "terms" && (
          <TermsTab
            organizationId={organizationId!}
            isHigher={isHigher || !level}
            canManage={mine.runs("registry")}
          />
        )}

        {activeTab === "ai-policy" && organizationId && (
          <AiPolicyPanel
            organizationId={organizationId}
            courses={coursesQuery.data ?? []}
            canManage={canManage}
            userId={user?.public_id}
          />
        )}

        {activeTab === "assignments" && organizationId && (
          <AssignmentsPanel
            organizationId={organizationId}
            courses={coursesQuery.data ?? []}
            student={false}
            canManage={canManage}
            userId={user?.public_id}
          />
        )}

        {activeTab === "courses" &&
          (coursesQuery.isLoading ? (
            <p className="cybrez-muted">Loading courses...</p>
          ) : coursesQuery.isError ? (
            <ErrorNote message="Unable to load courses." />
          ) : (
            <CoursesTab
              organizationId={organizationId!}
              courses={coursesQuery.data ?? []}
              members={membersQuery.data ?? []}
              userId={user?.public_id}
              level={level}
            />
          ))}

        {activeTab === "schedule" && (
          <section className="cybrez-card" style={{ padding: "1.25rem" }}>
            <h2>Class schedule</h2>
            {(coursesQuery.isError || roomsQuery.isError) && (
              <p className="cybrez-service-error" role="alert">
                Unable to load the courses and rooms needed to schedule a class.
              </p>
            )}
            {canManage && (
              <ScheduleForm
                courses={coursesQuery.data ?? []}
                rooms={roomsQuery.data ?? []}
                terms={termsQuery.data ?? []}
                schedule={editingSchedule}
                saving={saveSchedule.isPending}
                onSave={(data) => saveSchedule.mutate(data)}
                onCancel={cancelEdit}
              />
            )}
            {canManage &&
              !coursesQuery.isLoading &&
              !roomsQuery.isLoading &&
              !coursesQuery.isError &&
              !roomsQuery.isError &&
              (!coursesQuery.data?.length || !roomsQuery.data?.length) && (
                <p>Add at least one room and one course before scheduling a class.</p>
              )}
            {schedulesQuery.isLoading ? (
              <p>Loading class schedules...</p>
            ) : schedulesQuery.isError ? (
              <p className="cybrez-service-error" role="alert">
                Unable to load class schedules.
              </p>
            ) : schedulesQuery.data?.length ? (
              <ul>
                {schedulesQuery.data.map((schedule) => (
                  <li
                    key={schedule.public_id}
                    style={{ margin: "0.75rem 0" }}
                  >
                    {WEEKDAYS[schedule.weekday]} · {schedule.start_time.slice(0, 5)}
                    –{schedule.end_time.slice(0, 5)} · {schedule.course_name}
                    {" in "}
                    {schedule.room_name} · {schedule.lecturer_name}
                    {schedule.term_name && ` · ${schedule.term_name}`}
                    {canManage && (
                      <button
                        type="button"
                        className="cybrez-button cybrez-button-ghost"
                        onClick={() => editSchedule(schedule)}
                      >
                        Edit
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No classes have been scheduled.</p>
            )}
          </section>
        )}

        {activeTab === "timetable" && (
          <section className="cybrez-card" style={{ padding: "1.25rem" }}>
            {schedulesQuery.isLoading ? (
              <p>Loading weekly timetable...</p>
            ) : schedulesQuery.isError ? (
              <p className="cybrez-service-error" role="alert">
                Unable to load the weekly timetable.
              </p>
            ) : (
              <WeeklyTimetable
                schedules={schedulesQuery.data ?? []}
                showLecturers={canManage}
                emptyMessage={
                  canManage
                    ? "No classes have been scheduled yet."
                    : "No classes are assigned to you this week."
                }
              />
            )}
          </section>
        )}

        {activeTab === "events" && (
          <section className="cybrez-card" style={{ padding: "1.25rem" }}>
            <h2>School events</h2>
            {canManage && (
              <EventForm
                event={editingEvent}
                saving={saveEvent.isPending}
                onSave={(data) => saveEvent.mutate(data)}
                onCancel={cancelEdit}
              />
            )}
            {eventsQuery.isLoading ? (
              <p>Loading school events...</p>
            ) : eventsQuery.isError ? (
              <p className="cybrez-service-error" role="alert">
                Unable to load school events.
              </p>
            ) : eventsQuery.data?.length ? (
              <ul>
                {eventsQuery.data.map((event) => (
                  <li
                    key={event.public_id}
                    style={{ margin: "0.75rem 0" }}
                  >
                    <strong>{event.title}</strong>
                    {" · "}
                    {new Date(`${event.event_date}T00:00:00`).toLocaleDateString()}
                    {" · "}
                    {event.event_time.slice(0, 5)}
                    {" · "}
                    {event.place}
                    {canManage && (
                      <button
                        type="button"
                        className="cybrez-button cybrez-button-ghost"
                        onClick={() => editEvent(event)}
                      >
                        Edit
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No events have been added.</p>
            )}
          </section>
        )}
      </div>
    </PageState>
  );
}
