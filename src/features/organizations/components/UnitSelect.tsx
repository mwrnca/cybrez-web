import type { OrganizationUnit } from "../api/organizationUnitsApi";
import { flattenTree } from "../structure";

/** Choose a department. Works inside <Field>, which gives it the id. */
export default function UnitSelect({
  id,
  units,
  value,
  onChange,
  empty = "Choose a department",
  allow,
  required,
  disabled,
}: {
  id?: string;
  units: Pick<OrganizationUnit, "public_id" | "parent_unit_id" | "name">[];
  value: string;
  onChange: (id: string) => void;
  empty?: string;
  /** Leave out to allow every department. */
  allow?: (id: string) => boolean;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <select
      id={id}
      className="cybrez-select"
      value={value}
      required={required}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{empty}</option>
      {flattenTree(units).map(({ unit, depth }) => (
        <option
          key={unit.public_id}
          value={unit.public_id}
          disabled={allow ? !allow(unit.public_id) : false}
        >
          {"\u00a0\u00a0\u00a0".repeat(depth)}
          {unit.name}
        </option>
      ))}
    </select>
  );
}
