# Website notes

The full notes for both repos (what works, what does not, how to test, and what
you must do yourself) are in `Cybrez-core-api/NOTES.md`. Read that first.

## Restaurant and guest links (branch `feature/restaurant`)

- New staff pages: **Restaurant** (kitchen, orders and payments, menu, tables,
  settings), **Kitchen full screen**, two print pages, and **Guest links** in the
  Hotel page.
- New pages for guests, without a login: `/t/` a table, `/o/` one order, `/stay/`
  a hotel stay, `/h/` book a room. They do not load the rest of the app.
- One new package: `qrcode.react`. It draws the QR code on your own computer.
  Run `npm install` once after you switch to this branch.

## Departments (branch `feature/org-structure`)

- New pages: **Departments**, a page for each department, **My department** and
  **Requests**. The School page now has tabs for students, programmes,
  registrations and semesters. Students see **My studies** instead.
- The server decides who may do what. The website only hides buttons.
- Accepting an invitation now needs one click, so people first see what they join.
- Students no longer see menu items that they cannot open.
- Checked in a real browser at 360 and 1280 pixels as an owner, a Dean, a
  lecturer, a Registrar, a student, a head of Dispatch, and a signed-out person.

## The public website (branch `feature/marketing-site`)

### What was built

Six pages that anyone can open without logging in:

| Address | What it is |
|---|---|
| `/` | Home: the promise, each type of business, the basics, 3 steps, security |
| `/features` | Everything it does, for each type of business |
| `/about` | Why we build it, and what comes next |
| `/contact` | An email link. There is no form yet. |
| `/privacy`, `/terms` | Drafts. Both say so at the top. |

- People who are logged in see **Go to dashboard** instead of **Get started**.
- The pictures are real screens of CYBREZ with made-up demo data.
- Visitors do not download the app itself, so the pages open faster.
- The public pages also open when the backend is not running.

### What you must fill in

All of these are in one file, `src/config/site.ts`:

1. **Email:** now `hello@cybrez.example`. This is not a real address.
2. **Domain:** now `https://cybrez.example`. Write yours without a `/` at the
   end. The sitemap, `robots.txt` and link previews use it.
3. **Founder's name.** Until then, About shows a marked placeholder.
4. **Founder's photo:** put a square picture in the `public` folder, then write
   its name, for example `"/founder.webp"`.

Build again after a change (`npm.cmd run build`).

Before launch, also:

- Ask a lawyer to finish **Privacy** and **Terms**. When they are final, remove
  `draft: true` and the word "(draft)" from their titles in `site.ts`, the
  "(draft)" in the footer (`SiteLayout.tsx`), and `<DraftNotice />` on both
  pages. Until then, search engines are asked not to list them.
- Decide the prices. Home says "Pricing coming soon".
- Read the About page. The words are a first draft of your story, so change
  anything that does not sound like you.

The words about features are in `src/features/marketing/content.ts`. Only write
what works today. Plans go under "Coming soon".

### How to test it by hand

1. Start the backend and the website (see "How to try it" below).
2. Open `http://localhost:5173` in a private window, so you are logged out.
3. **Phone:** press `F12`, then `Ctrl+Shift+M`, and set the width to **360**.
   - Open each page. Nothing should move sideways.
   - Press the menu button, then **About**. The menu should close.
   - Press **See how it works**. It should jump to the 3 steps.
4. **Desktop:** set the width to **1280**. The menu is now a row of links.
5. Press `Tab` a few times. A gold line shows where you are.
6. Log in, then open `/` again. The button should say **Go to dashboard**.
7. Open an invitation link while logged out, then log in. You should come back
   to the invitation.
8. To see the sitemap and the title of each page: `npm.cmd run build`, then
   `npm.cmd run preview`, and open `/sitemap.xml` and `/robots.txt`.

### Simple choices I made

- Logged-in people can now open `/`. Before, it sent them to the dashboard.
- An unknown address goes to the dashboard if you are logged in, else to Home.
- "Coming soon" items come from `PRODUCT.md` and `IDEAS.md`. They are plans,
  not promises, so remove any you do not want to show.
- When you publish, the host should use the file for an address if there is one
  (such as `about/index.html`), and send all other addresses to `index.html`.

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
- The timetable repeats each week, all year or in one semester. It does not manage holidays or one-time class dates.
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
