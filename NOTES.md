# Website notes

The full notes for both repos (what works, what does not, how to test, and what
you must do yourself) are in `Cybrez-core-api/NOTES.md`. Read that first.

## What works

- **Newest:** calendar, chats, announcements, files on tasks, CSV import, setup
  checklist, audit log, and the Hotel and Logistics pages.
- The website can be installed on a phone, and has a bar at the bottom on small
  screens. The service worker (`public/sw.js`) only runs in the built version,
  not with `npm run dev`.

- The dashboard's My Day area shows assigned overdue and due-today tasks, a
  lecturer's classes scheduled for today, and up to ten unread notifications.
- My Day adapts to phone widths and includes loading, error, and empty states.
- "Today" follows the server's local date; school timetables are recurring by
  weekday rather than individual class dates.
- Organizations can be General, School, Hotel, or Logistics. Old organizations stay General.
- Only School organizations show the School area.
- School owners and admins can add, edit, and list rooms and courses.
- A course lecturer must be a member of that school. A lecturer cannot be removed while they are assigned to a course.
- Owners and admins can schedule classes and edit schedules. The app blocks overlapping classes in the same room or for the same lecturer.
- The weekly timetable shows every class to owners and admins. Other members see only classes assigned to them as lecturer. It fits phone screens.
- Owners and admins can add and edit school events. All school members can view them.
- School data is private to members of that organization.
- The school database changes were tested by upgrading a new, temporary database. The temporary database was removed; the `cybrez` database was not dropped.
- School memberships can now use a non-managing Student role. Admins and
  lecturers can invite students with an acceptance link and enroll students in
  courses. Student pages show only enrolled courses, their weekly timetable,
  and upcoming school events.
- Students can be invited with a link, even before they have an account, or by
  direct message if they already have one.
- Students upload work and say whether they used AI. Staff see that statement,
  a similarity report that needs human review, and can give feedback and grades.
- **School > AI policy** has the approved tools, each course's rule, and the
  switch for the optional AI-writing check (off by default).
- The task page sits beside the sidebar, so Logout, Back and Add all work.

## What is not included yet

- Rooms, courses, schedules, and events do not have delete buttons.
- The timetable repeats each week. It does not manage semesters, holidays, or one-time class dates.
- Events have one date and start time; they do not have an end time or reminders.
- Nothing has been deployed.

## Assumptions

- Weekdays start with Monday. A class repeats on that weekday every week.
- Class and event times are the school's local time. No school time zone is configured yet.
- Owners and admins manage school resources. Other members can view them; lecturers see only their own classes in the timetable.

## How to try it

1. In Ubuntu/WSL, start PostgreSQL:

   ```sh
   sudo service postgresql start
   ```

2. In a backend PowerShell terminal:

   ```powershell
   cd C:\CYBREZ\Cybrez-core-api
   .\.venv\Scripts\python.exe -m alembic upgrade head
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
   ```

3. In a second terminal, start the website:

   ```powershell
   cd C:\CYBREZ\cybrez-web
   npm.cmd run dev
   ```

4. Open `http://localhost:5173`. Create an organization and choose **School**.
5. In **School**, add rooms, then add courses and choose a member as each lecturer. Invite a second account first if needed.
6. Under **Class schedule**, add a class. Try scheduling another class at an overlapping time in the same room or for the same lecturer; the app should reject it. Back-to-back classes are allowed.
7. Open **Weekly timetable** as the owner/admin, then sign in as a lecturer to check that only their classes appear.
8. Under **Events**, add an event with a title, date, time, and place.

## Checks run

- `npm.cmd test`, `npm.cmd run check`, `npm.cmd run build` and
  `npm.cmd run lint` pass. Lint prints one old warning in `ThemeContext.tsx`.
- Run `npm.cmd ci` once to install the safer package versions.
