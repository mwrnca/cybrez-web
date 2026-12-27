import { useEffect, useState } from "react";

import type {
  CreateProjectRequest,
  Project,
} from "@/types/project";

import { ErrorNote, Field } from "@/components/module";
import UnitSelect from "@/features/organizations/components/UnitSelect";
import {
  useMyUnits,
  useOrganizationUnits,
} from "@/features/organizations/hooks/useOrganizationUnits";
import { formatUserFacingError } from "@/utils/errorUtils";

type Props = {
  organizationId: string;
  initialData?: Project;
  loading?: boolean;
  onSubmit: (
    data: CreateProjectRequest
  ) => Promise<void>;
};

export default function ProjectForm({
  organizationId,
  initialData,
  loading = false,
  onSubmit,
}: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unitId, setUnitId] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const units = useOrganizationUnits(organizationId, !initialData);
  const mine = useMyUnits(organizationId, !initialData);
  const orgWide = !!mine.access?.organization_wide;

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description ?? "");
    }
  }, [initialData]);

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setProblem(null);
    try {
      await onSubmit({
        name,
        description,
        ...(initialData ? {} : { unit_id: unitId || null }),
      });
    } catch (error) {
      setProblem(
        formatUserFacingError(error, "This project could not be saved.")
      );
      return;
    }

    if (!initialData) {
      setName("");
      setDescription("");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="cybrez-project-form"
    >
      <div className="cybrez-form-fields">
        <div className="cybrez-form-field">
          <span>Project Name</span>

          <input
            className="cybrez-input"
            type="text"
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="cybrez-form-field">
          <span>Description</span>

          <textarea
            className="cybrez-textarea"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
          />
        </div>

        {!initialData && !!units.data?.length && (
          <Field label="Department">
            <UnitSelect
              units={units.data}
              value={unitId}
              onChange={setUnitId}
              required={!orgWide}
              empty={orgWide ? "The whole organization" : "Choose a department"}
              allow={mine.manages}
            />
          </Field>
        )}

        <ErrorNote message={problem} />
      </div>

      <div className="cybrez-form-actions">
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={loading || !name.trim()}
        >
          {loading
            ? initialData
              ? "Updating..."
              : "Creating..."
            : initialData
              ? "Update"
              : "Create"}
        </button>
      </div>
    </form>
  );
}