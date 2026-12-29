# CYBREZ Product Overview

CYBREZ is a shared workspace platform with a common core and organization-specific modules.

**CYBREZ is one core plus modules.** Most of the work goes into things every
business needs. Each module is a thin layer on top.

## Shared core

Every organization type has:

- Organizations, members, roles and invitations
- Departments in levels, each with a head. People are invited into a department
- Projects and tasks in a department, with files, and approval by the head
- Requests for leave, purchases and other things, answered by the head
- One calendar with tasks, deadlines, events, classes and deliveries
- Messages between members, and an announcements board
- Search that only shows what your role may see
- A dashboard with simple counts
- Notifications, in the app and by email
- CSV import of members
- A first-time setup checklist
- An audit log for the owner and admins

A module adds pages for one kind of organization. It never shows one
organization's private data to another.

## Modules

| Module | For | What it has |
|---|---|---|
| School | `school` | Rooms, courses, timetable, events, student records, programmes, semesters, course registration, assignments |
| Hotel | `hotel` | Room types with prices, rooms, bookings, check-in and check-out, housekeeping, guest orders, bills, and a page for each guest with a link or QR code |
| Restaurant | `restaurant`, or inside a hotel | Menu, tables with a QR code, orders without an account, kitchen screen, records |
| Logistics | `logistics` | Vehicles, drivers, deliveries, "my deliveries today", proof of delivery |

General organizations use only the shared core.

## Build order

1. **Block A:** shared core
2. **Block B:** hotel module
3. **Block C:** logistics module
4. **Block D:** the website can be installed on a phone
5. **Departments and hierarchy:** heads, approvals, requests and student records
6. **Restaurants and guest links:** guests order, check in and check out with a
   QR code or link
7. **Next:** school extras (attendance, gradebook, transcript, parent view), then
   a native phone app that wraps the website (`cybrez-mobile`)
8. **Later:** payments (M-Pesa), SMS, more languages including Swahili, and
   subscription billing

More ideas are in `IDEAS.md`. What works today is in
`Cybrez-core-api/NOTES.md`.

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

The school module is built. See the table above for the others.
