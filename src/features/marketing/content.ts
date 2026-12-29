import hotelScreen from "@/assets/site/hotel.webp";
import logisticsScreen from "@/assets/site/logistics.webp";
import restaurantScreen from "@/assets/site/restaurant.jpg";
import schoolScreen from "@/assets/site/school.webp";
import teamScreen from "@/assets/site/team.webp";

/**
 * The words on the public website about what CYBREZ does.
 *
 * Only write what works today. Anything planned goes in `comingSoon`.
 */
export interface Screenshot {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface BusinessType {
  id: string;
  name: string;
  promise: string;
  screen: Screenshot;
  /** Short list for the home page. */
  highlights: string[];
  /** The full story for the features page. */
  details: { title: string; text: string }[];
  comingSoon?: string;
}

export const BUSINESS_TYPES: BusinessType[] = [
  {
    id: "school",
    name: "Schools",
    promise: "Everyone knows where to be, and what to hand in.",
    screen: {
      src: schoolScreen,
      width: 1100,
      height: 629,
      alt: "A weekly timetable with the time, course, room and lecturer of each class.",
    },
    highlights: [
      "A weekly timetable that refuses clashing classes",
      "Students see only their own courses and work",
      "Assignments with files, feedback and grades",
    ],
    details: [
      {
        title: "Timetable without clashes",
        text: "Add rooms, courses and lecturers, then plan the week. Two classes cannot use the same room or the same lecturer at the same time.",
      },
      {
        title: "Student records",
        text: "Each student has an admission number, a department or class, and a status. They see only their own courses, timetable and school events.",
      },
      {
        title: "Programmes and course registration",
        text: "For universities and colleges: choose the courses of each year and semester. Students register online, and the head of their department approves.",
      },
      {
        title: "Assignments",
        text: "Students hand in files and can hand in again, and every version is kept. Lecturers give feedback and a grade.",
      },
      {
        title: "Similarity reports",
        text: "See matching text between work handed in at your own school. The report never gives a verdict. A person always decides.",
      },
      {
        title: "Clear rules about AI",
        text: "List the tools your school allows and set a rule for each course. Students say whether they used AI each time they hand in work.",
      },
    ],
    comingSoon: "attendance, a gradebook and a view for parents",
  },
  {
    id: "hotel",
    name: "Hotels",
    promise: "The front desk and housekeeping finally see the same thing.",
    screen: {
      src: hotelScreen,
      width: 1053,
      height: 544,
      alt: "A booking calendar with one row for each room and one column for each night.",
    },
    highlights: [
      "A booking calendar that refuses double bookings",
      "Guests book, check in, order and check out with a link or QR code",
      "A housekeeping board, from cleaning to ready",
    ],
    details: [
      {
        title: "Bookings",
        text: "See two weeks at a time, room by room. The same room cannot be booked twice for the same night.",
      },
      {
        title: "Check-in and check-out",
        text: "A guest can only check in to a room that is ready. After check-out, the room goes straight to the cleaning list.",
      },
      {
        title: "Housekeeping",
        text: "Every room is on one board: to clean, to inspect, or ready. Staff can leave a note on a room.",
      },
      {
        title: "Guest orders",
        text: "Guests ask for food, laundry and other things on their own phone, and staff follow each one until it is delivered.",
      },
      {
        title: "A page for every guest",
        text: "With their own link or QR code, guests check in, see their bill and check out. New guests can book a free room themselves. You decide what is allowed.",
      },
      {
        title: "Your restaurant, connected",
        text: "Switch on a restaurant inside the hotel, or connect one you already run. Room service goes to the kitchen and onto the room bill.",
      },
    ],
    comingSoon: "paying the bill online",
  },
  {
    id: "restaurant",
    name: "Restaurants",
    promise: "Guests scan, order and follow their food. The kitchen sees it at once.",
    screen: {
      src: restaurantScreen,
      width: 446,
      height: 942,
      alt: "A menu on a phone for table 4, with prices and buttons to add dishes to the order.",
    },
    highlights: [
      "A QR code for every table, without an app or account",
      "A live kitchen screen: new, cooking, ready",
      "Every order and payment written down",
    ],
    details: [
      {
        title: "Order at the table",
        text: "Guests scan the code, choose from your menu and send the order. Then they see when it is cooking and when it is ready.",
      },
      {
        title: "Kitchen screen",
        text: "New orders appear by themselves, with a sound if you like. The chef moves each one along with one button.",
      },
      {
        title: "Menu",
        text: "Change dishes and prices at any time. Mark a dish as sold out, and guests cannot order it any more.",
      },
      {
        title: "Records",
        text: "See what was sold, what is paid and what is still open, for one day or many.",
      },
    ],
    comingSoon: "paying at the table with a phone",
  },
  {
    id: "logistics",
    name: "Logistics companies",
    promise: "Every delivery has a driver, a vehicle and proof.",
    screen: {
      src: logisticsScreen,
      width: 563,
      height: 1140,
      alt: "A driver's phone with today's deliveries and buttons to mark one as delivered or failed.",
    },
    highlights: [
      "One driver and one vehicle for one job at a time",
      "Drivers see their own deliveries for today",
      "Proof of delivery with a photo and a name",
    ],
    details: [
      {
        title: "Plan and assign",
        text: "Add a delivery, then choose a driver and a vehicle. CYBREZ refuses it if either is already busy at that time.",
      },
      {
        title: "My deliveries today",
        text: "Drivers open one list on their phone and mark each step: picked up, on the way, delivered or failed.",
      },
      {
        title: "Proof of delivery",
        text: "A delivery is only finished with a photo and the name of the person who received it.",
      },
      {
        title: "Notes and history",
        text: "Keep notes on each delivery, and see why one failed before you try again.",
      },
    ],
    comingSoon: "trips with many stops",
  },
  {
    id: "team",
    name: "Teams and other organizations",
    promise: "A shared place for the work, even without a special module.",
    screen: {
      src: teamScreen,
      width: 1051,
      height: 715,
      alt: "A list of project tasks, each with its status and priority.",
    },
    highlights: [
      "Projects and tasks with a status and a priority",
      "Comments and files next to the work",
      "Departments with a head who approves the work",
    ],
    details: [
      {
        title: "Projects and tasks",
        text: "Break work into tasks, give each one to a person, and set a due date and a priority.",
      },
      {
        title: "Talk where the work is",
        text: "Comment on a task and add its files there, so nobody has to search through old chats.",
      },
      {
        title: "Departments",
        text: "Set up departments, branches or teams, in levels if you need them. Each has a head who gives out the work and approves it.",
      },
    ],
  },
];

/** What every kind of organization gets. */
export const SHARED_FEATURES: { title: string; text: string }[] = [
  {
    title: "Departments",
    text: "Everyone has a place, and every department has a head.",
  },
  {
    title: "Requests",
    text: "Ask for leave or a purchase. The head of your department answers.",
  },
  {
    title: "Tasks",
    text: "Who does what, by when, and what is late.",
  },
  {
    title: "Calendar",
    text: "Your tasks, deadlines, events, classes and deliveries on one page.",
  },
  {
    title: "Messages",
    text: "Private chats between two members of an organization.",
  },
  {
    title: "Announcements",
    text: "One post from an admin that everyone in the organization sees.",
  },
  {
    title: "Files",
    text: "Pictures and documents kept with the task they belong to.",
  },
  {
    title: "Search",
    text: "Find projects, tasks and people. You only find what you may open.",
  },
  {
    title: "Reports",
    text: "A dashboard with simple counts and charts: open work, late work, what is next.",
  },
  {
    title: "Roles and permissions",
    text: "Five levels, from owner to viewer, decide who can see and change what.",
  },
];
