/** Plain rules about departments, without React, so they are easy to test. */

export type UnitKind = "school" | "department" | "class" | "branch" | "team";
export type UnitPosition = "head" | "deputy" | "member";
export type SchoolLevel = "higher" | "basic";
export type UnitFunction =
  | "registry"
  | "front_office"
  | "housekeeping"
  | "food_beverage"
  | "kitchen"
  | "dispatch"
  | "fleet";

/** On screen we never say "unit": in many universities that is a course. */
export const KIND_LABELS: Record<UnitKind, string> = {
  school: "School",
  department: "Department",
  class: "Class",
  branch: "Branch",
  team: "Team",
};

export const POSITION_LABELS: Record<UnitPosition, string> = {
  head: "Head",
  deputy: "Deputy",
  member: "Member",
};

/** Whose head also runs a page of the organization's own module. */
export const FUNCTIONS: Partial<
  Record<string, Partial<Record<UnitFunction, string>>>
> = {
  school: { registry: "Admits students and sets the semesters" },
  hotel: {
    front_office: "Bookings",
    housekeeping: "Housekeeping",
    food_beverage: "Guest orders",
    kitchen: "The restaurant kitchen",
  },
  restaurant: { kitchen: "The kitchen and the menu" },
  logistics: { dispatch: "Deliveries", fleet: "Vehicles and drivers" },
};

type Node = { public_id: string; parent_unit_id?: string | null; name: string };

/** Every department with its depth, each one right after the one above it. */
export function flattenTree<Unit extends Node>(
  units: Unit[],
): { unit: Unit; depth: number }[] {
  const known = new Set(units.map((unit) => unit.public_id));
  const children = new Map<string | null, Unit[]>();
  for (const unit of units) {
    const parent =
      unit.parent_unit_id && known.has(unit.parent_unit_id)
        ? unit.parent_unit_id
        : null;
    children.set(parent, [...(children.get(parent) ?? []), unit]);
  }
  const rows: { unit: Unit; depth: number }[] = [];
  const add = (parent: string | null, depth: number) => {
    for (const unit of children.get(parent) ?? []) {
      rows.push({ unit, depth });
      add(unit.public_id, depth + 1);
    }
  };
  add(null, 0);
  return rows;
}

/** From the top down to this department. */
export function unitPath<Unit extends Node>(units: Unit[], id: string): Unit[] {
  const byId = new Map(units.map((unit) => [unit.public_id, unit]));
  const path: Unit[] = [];
  let current = byId.get(id);
  while (current && !path.includes(current)) {
    path.unshift(current);
    current = current.parent_unit_id
      ? byId.get(current.parent_unit_id)
      : undefined;
  }
  return path;
}

/** This department and everything under it. */
export function withBelow(units: Node[], id: string): Set<string> {
  return new Set(
    units
      .filter((unit) =>
        unitPath(units, unit.public_id).some((above) => above.public_id === id),
      )
      .map((unit) => unit.public_id),
  );
}

export interface SuggestedUnit {
  name: string;
  kind: UnitKind;
  function?: UnitFunction;
  children?: SuggestedUnit[];
}

const department = (
  name: string,
  extra: Partial<SuggestedUnit> = {},
): SuggestedUnit => ({ name, kind: "department", ...extra });

const school = (name: string, departments: string[]): SuggestedUnit => ({
  name,
  kind: "school",
  children: departments.map((item) => department(item)),
});

const form = (year: number): SuggestedUnit => ({
  name: `Form ${year}`,
  kind: "class",
  children: ["East", "West"].map((stream) => ({
    name: `${year} ${stream}`,
    kind: "class",
  })),
});

/** The first list we offer. People untick, rename and add before saving. */
export function suggestedUnits(
  type: "general" | "school" | "hotel" | "restaurant" | "logistics",
  level: SchoolLevel | null = null,
): SuggestedUnit[] {
  if (type === "school" && level === "basic") {
    return [
      ...[1, 2, 3, 4].map(form),
      department("Languages"),
      department("Mathematics"),
      department("Sciences"),
      department("Humanities"),
      department("Administration", { function: "registry" }),
      department("Finance"),
    ];
  }
  if (type === "school") {
    return [
      school("School of Law", ["Public Law", "Private Law"]),
      school("School of Business", ["Accounting and Finance", "Management"]),
      school("School of Science, Engineering and Technology", [
        "Computer Science",
        "Engineering",
      ]),
      department("Registry", { function: "registry" }),
      department("Finance"),
      department("HR"),
      department("Library"),
      department("ICT"),
      department("Student Affairs"),
    ];
  }
  if (type === "hotel") {
    return [
      department("Front Office", { function: "front_office" }),
      department("Housekeeping", { function: "housekeeping" }),
      department("Food and Beverage", { function: "food_beverage" }),
      department("Kitchen", { function: "kitchen" }),
      department("Maintenance"),
      department("Finance"),
      department("HR"),
      department("Security"),
    ];
  }
  if (type === "restaurant") {
    return [
      department("Kitchen", { function: "kitchen" }),
      department("Service and Counter"),
      department("Stock"),
      department("Finance"),
    ];
  }
  if (type === "logistics") {
    return [
      department("Dispatch", { function: "dispatch" }),
      department("Fleet", { function: "fleet" }),
      department("Warehouse"),
      department("Customer Service"),
      department("Finance"),
      department("HR"),
    ];
  }
  return ["Management", "Operations", "Sales", "Finance", "HR", "ICT"].map(
    (name) => department(name),
  );
}

/** One line of the set-up form. `parent` is the key of the line above it. */
export interface DraftUnit {
  key: string;
  parent: string | null;
  name: string;
  kind: UnitKind;
  function?: UnitFunction;
  chosen: boolean;
}

export function toDraft(units: SuggestedUnit[]): DraftUnit[] {
  return units.flatMap((unit, index) => {
    const key = String(index);
    const line = (item: SuggestedUnit, id: string, parent: string | null) => ({
      key: id,
      parent,
      name: item.name,
      kind: item.kind,
      function: item.function,
      chosen: true,
    });
    return [
      line(unit, key, null),
      ...(unit.children ?? []).map((child, at) =>
        line(child, `${key}.${at}`, key),
      ),
    ];
  });
}

/** What is sent to the server: only ticked lines, under a ticked parent. */
export function fromDraft(draft: DraftUnit[]): SuggestedUnit[] {
  const pick = (parent: string | null): SuggestedUnit[] =>
    draft
      .filter((line) => line.parent === parent && line.chosen && line.name.trim())
      .map((line) => ({
        name: line.name.trim(),
        kind: line.kind,
        function: line.function,
        children: pick(line.key),
      }));
  return pick(null);
}

/** "acme:123" in a notification about a request: organization, then request. */
export function notificationPath(
  type: string,
  reference: string | null | undefined,
): string | null {
  if (!reference) return null;
  switch (type) {
    case "direct_message":
      return `/messages/${reference}`;
    case "announcement":
      return `/organizations/${reference}/announcements`;
    case "delivery":
      return `/organizations/${reference}/logistics`;
    case "unit_placement":
      return `/organizations/${reference}/units`;
    case "student_status":
    case "course_registration":
      return `/organizations/${reference}/school`;
    case "task_assignment":
    case "task_to_allocate":
    case "task_review":
    case "task_reviewed":
      return `/tasks/${reference}`;
    case "staff_request":
      return `/organizations/${reference.split(":")[0]}/requests`;
    default:
      return null;
  }
}
