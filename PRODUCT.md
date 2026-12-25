# CYBREZ Product Overview

CYBREZ is a shared workspace platform with a common core and organization-specific modules.

## Shared core

Every organization uses the same core capabilities:

- Organizations and members
- Organization roles and permissions
- Projects and tasks
- Invitations
- Notifications

The shared core is the foundation. Modules add workflows for a particular kind of organization without exposing one organization's private data to another.

## Modules

The planned module order is:

1. **Schools** — rooms, courses, class schedules, weekly timetables, and school events.
2. **Hotels** — planned for a later phase.
3. **Logistics** — planned for a later phase.

Organizations can also be general-purpose workspaces without a specialized module.

## School module plan

Extend the school module so students, lecturers, and school admins can use one
login for their school work. Only organizations marked as schools should see
school pages and school data.

Build and verify in this order:

1. **Students** — add a non-managing student role, course enrollment and
   invitations, plus a student-only weekly schedule, upcoming events, and
   course list.
2. **Assignments** — let lecturers create course assignments and students
   upload private submissions with version history; provide lecturer feedback
   and grades.
3. **Notifications** — notify users in-app and optionally by email about
   assignments, deadlines, receipts, and feedback.
4. **Integrity reports** — compare submission text only within an
   organization, and show matches as a review aid requiring human review.
5. **AI-text checks** — provide an optional external detector integration,
   disabled by default, with clear reliability warnings and no automatic
   penalties.
6. **AI policy** — maintain school-approved tools and set course or assignment
   policies; collect a student declaration with each submission.

Protect student work so only the student, the course's lecturers, and school
admins can access it. Keep uploads outside the repository behind a storage
interface. Cover access boundaries and each feature with tests. Use
migrations and seed data, and document implementation status and test steps in
`NOTES.md`.

Hotel and logistics modules are not part of this version.
