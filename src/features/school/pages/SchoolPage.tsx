import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import PageState from "@/components/PageState";
import { useAuth } from "@/contexts/useAuth";
import { getOrganization } from "@/features/organizations/api/organizationsApi";
import { useMembers } from "@/features/memberships/hooks";
import { useOrganization } from "@/hooks/useOrganization";
import { formatUserFacingError } from "@/utils/errorUtils";
import EventForm from "../components/EventForm";
import ScheduleForm from "../components/ScheduleForm";
import WeeklyTimetable from "../components/WeeklyTimetable";
import {
  createSchoolSchedule,
  createSchoolCourse,
  createSchoolEvent,
  createSchoolRoom,
  getSchoolCourses,
  getSchoolEvents,
  getSchoolRooms,
  getSchoolSchedules,
  updateSchoolSchedule,
  updateSchoolCourse,
  updateSchoolEvent,
  updateSchoolRoom,
  type SchoolCourse,
  type SchoolEvent,
  type SchoolEventPayload,
  type SchoolRoom,
  type SchoolSchedule,
  type SchoolSchedulePayload,
} from "../api/schoolApi";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function SchoolPage() {
  const { organizationId } = useParams();
  const { setOrganization } = useOrganization();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] =
    useState<
      "rooms" | "courses" | "schedule" | "timetable" | "events"
    >("rooms");
  const [roomName, setRoomName] = useState("");
  const [editingRoom, setEditingRoom] = useState<SchoolRoom | null>(null);
  const [courseName, setCourseName] = useState("");
  const [lecturerId, setLecturerId] = useState("");
  const [editingCourse, setEditingCourse] = useState<SchoolCourse | null>(null);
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
  const invalidateCourses = () =>
    queryClient.invalidateQueries({
      queryKey: ["school-courses", organizationId],
    });
  const invalidateSchedules = () =>
    queryClient.invalidateQueries({
      queryKey: ["school-schedules", organizationId],
    });
  const invalidateEvents = () =>
    queryClient.invalidateQueries({
      queryKey: ["school-events", organizationId],
    });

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

  const saveCourse = useMutation({
    mutationFn: () =>
      editingCourse
        ? updateSchoolCourse(organizationId!, editingCourse.public_id, {
            name: courseName,
            lecturer_id: lecturerId,
          })
        : createSchoolCourse(organizationId!, {
            name: courseName,
            lecturer_id: lecturerId,
          }),
    onSuccess: async () => {
      await invalidateCourses();
      setCourseName("");
      setLecturerId("");
      setEditingCourse(null);
      setActionError(null);
    },
    onError: (error) =>
      setActionError(formatUserFacingError(error, "Unable to save this course.")),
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

  function editRoom(room: SchoolRoom) {
    setActiveTab("rooms");
    setEditingRoom(room);
    setRoomName(room.name);
    setActionError(null);
  }

  function editCourse(course: SchoolCourse) {
    setActiveTab("courses");
    setEditingCourse(course);
    setCourseName(course.name);
    setLecturerId(course.lecturer_id);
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
    setEditingCourse(null);
    setCourseName("");
    setLecturerId("");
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
      <div className="cybrez-page">
        <header className="cybrez-page-header">
          <div>
            <span className="cybrez-badge">School</span>
            <h1>{organization?.name}</h1>
            <p>
              Manage courses, rooms, class schedules, and school events.
            </p>
          </div>
        </header>

        <nav
          aria-label="School resources"
          className="cybrez-section-header school-resource-tabs"
        >
          <button
            type="button"
            className={`cybrez-button ${activeTab === "rooms" ? "cybrez-button-primary" : "cybrez-button-secondary"}`}
            onClick={() => {
              setActiveTab("rooms");
              cancelEdit();
            }}
          >
            Rooms
          </button>
          <button
            type="button"
            className={`cybrez-button ${activeTab === "courses" ? "cybrez-button-primary" : "cybrez-button-secondary"}`}
            onClick={() => {
              setActiveTab("courses");
              cancelEdit();
            }}
          >
            Courses
          </button>
          <button
            type="button"
            className={`cybrez-button ${activeTab === "schedule" ? "cybrez-button-primary" : "cybrez-button-secondary"}`}
            onClick={() => {
              setActiveTab("schedule");
              cancelEdit();
            }}
          >
            Class schedule
          </button>
          <button
            type="button"
            className={`cybrez-button ${activeTab === "timetable" ? "cybrez-button-primary" : "cybrez-button-secondary"}`}
            onClick={() => {
              setActiveTab("timetable");
              cancelEdit();
            }}
          >
            Weekly timetable
          </button>
          <button
            type="button"
            className={`cybrez-button ${activeTab === "events" ? "cybrez-button-primary" : "cybrez-button-secondary"}`}
            onClick={() => {
              setActiveTab("events");
              cancelEdit();
            }}
          >
            Events
          </button>
        </nav>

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

        {activeTab === "courses" && (
          <section className="cybrez-card" style={{ padding: "1.25rem" }}>
            <h2>Courses</h2>
            {canManage && (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  saveCourse.mutate();
                }}
                style={{ display: "grid", gap: "0.75rem", margin: "1rem 0" }}
              >
                <input
                  className="cybrez-input"
                  aria-label="Course name"
                  placeholder="Course name"
                  value={courseName}
                  onChange={(event) => setCourseName(event.target.value)}
                  maxLength={160}
                  required
                />
                <select
                  className="cybrez-input"
                  aria-label="Lecturer"
                  value={lecturerId}
                  onChange={(event) => setLecturerId(event.target.value)}
                  required
                >
                  <option value="" disabled>Select a lecturer</option>
                  {membersQuery.data?.map((member) => (
                    <option key={member.user_id} value={member.user_id}>
                      {member.user_full_name}
                    </option>
                  ))}
                </select>
                <div>
                  <button
                    className="cybrez-button cybrez-button-primary"
                    type="submit"
                    disabled={saveCourse.isPending || !lecturerId}
                  >
                    {editingCourse ? "Save course" : "Add course"}
                  </button>
                  {editingCourse && (
                    <button
                      className="cybrez-button cybrez-button-secondary"
                      type="button"
                      onClick={cancelEdit}
                      style={{ marginLeft: "0.5rem" }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}
            {coursesQuery.isLoading ? (
              <p>Loading courses...</p>
            ) : coursesQuery.isError ? (
              <p className="cybrez-service-error" role="alert">Unable to load courses.</p>
            ) : coursesQuery.data?.length ? (
              <ul>
                {coursesQuery.data.map((course) => (
                  <li key={course.public_id} style={{ margin: "0.75rem 0" }}>
                    {course.name} — {course.lecturer_name}
                    {canManage && (
                      <button
                        type="button"
                        className="cybrez-button cybrez-button-ghost"
                        onClick={() => editCourse(course)}
                      >
                        Edit
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No courses have been added.</p>
            )}
          </section>
        )}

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
