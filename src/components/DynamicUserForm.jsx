import React, { useRef, useState } from "react";
import { toast } from "react-toastify";

const ROLE_OPTIONS = [
  { value: "developer", label: "Developer" },
  { value: "designer", label: "Designer" },
  { value: "manager", label: "Manager" },
  { value: "qa", label: "QA" },
];

function buildRow(id) {
  return {
    id,
    text: "",
    role: "",
  };
}

function validateRows(rows) {
  const errors = {};
  const textOnlyPattern = /^[A-Za-z][A-Za-z\s'-]*$/;

  rows.forEach((row) => {
    const rowErrors = {};
    const trimmedText = row.text.trim();

    if (!trimmedText) {
      rowErrors.text = "This field is required.";
    } else if (trimmedText.length < 3) {
      rowErrors.text = "Please enter at least 3 characters.";
    } else if (!textOnlyPattern.test(trimmedText)) {
      rowErrors.text = "Use letters, spaces, apostrophes, or hyphens only.";
    }

    if (!row.role) {
      rowErrors.role = "Please select an option.";
    }

    if (Object.keys(rowErrors).length > 0) {
      errors[row.id] = rowErrors;
    }
  });

  return errors;
}

export default function DynamicUserForm() {
  const nextIdRef = useRef(2);
  const [rows, setRows] = useState([buildRow(1)]);
  const [errors, setErrors] = useState({});
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [submittedRows, setSubmittedRows] = useState([]);

  function handleChange(id, field, value) {
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      )
    );
  }

  function handleAddRow() {
    const newRow = buildRow(nextIdRef.current);
    nextIdRef.current += 1;
    setRows((currentRows) => [...currentRows, newRow]);
  }

  function handleDeleteClick(id) {
    const selectedRow = rows.find((row) => row.id === id);

    if (!selectedRow) {
      return;
    }

    const isEmptyRow = !selectedRow.text.trim() && !selectedRow.role;

    if (isEmptyRow) {
      handleConfirmDelete(id);
      return;
    }

    setPendingDeleteId(id);
  }

  function handleCancelDelete() {
    setPendingDeleteId(null);
  }

  function handleConfirmDelete(id) {
    setRows((currentRows) => {
      if (currentRows.length === 1) {
        return currentRows;
      }

      return currentRows.filter((row) => row.id !== id);
    });

    setErrors((currentErrors) => {
      if (!currentErrors[id]) return currentErrors;

      const updatedErrors = { ...currentErrors };
      delete updatedErrors[id];
      return updatedErrors;
    });

    setSubmittedRows((currentRows) =>
      currentRows.filter((row) => row.id !== id)
    );

    setPendingDeleteId(null);
    toast.success("Row deleted successfully.");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateRows(rows);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setSubmittedRows(rows.map((row) => ({ ...row })));
    toast.success("Form submitted successfully.");
  }

  return (
    <div className="mx-auto max-w-5xl rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-6">
        <h1 className="text-center text-xl font-semibold text-slate-900 sm:text-2xl">
          User Form
        </h1>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-4">
          {rows.map((row, index) => {
            const rowErrors = errors[row.id] || {};
            const canDelete = rows.length > 1;
            const isConfirmingDelete = pendingDeleteId === row.id;

            return (
              <div
                key={row.id}
                className="rounded-2xl border border-slate-200 p-4 sm:p-5"
              >
                <div className="mb-3 text-sm font-medium text-slate-700">
                  Row {index + 1}
                </div>

                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:gap-3">
                  <div>
                    <label
                      htmlFor={`text-${row.id}`}
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      Input Field
                    </label>
                    <input
                      id={`text-${row.id}`}
                      type="text"
                      value={row.text}
                      onChange={(event) =>
                        handleChange(row.id, "text", event.target.value)
                      }
                      inputMode="text"
                      placeholder="Please enter user information"
                      aria-invalid={Boolean(rowErrors.text)}
                      aria-describedby={
                        rowErrors.text ? `text-error-${row.id}` : undefined
                      }
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-200"
                    />
                    {rowErrors.text ? (
                      <p
                        id={`text-error-${row.id}`}
                        className="mt-2 text-sm text-red-600"
                      >
                        {rowErrors.text}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor={`role-${row.id}`}
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      Select Box
                    </label>
                    <select
                      id={`role-${row.id}`}
                      value={row.role}
                      onChange={(event) =>
                        handleChange(row.id, "role", event.target.value)
                      }
                      aria-invalid={Boolean(rowErrors.role)}
                      aria-describedby={
                        rowErrors.role ? `role-error-${row.id}` : undefined
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-200"
                    >
                      <option value="">Please select an option</option>
                      {ROLE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {rowErrors.role ? (
                      <p
                        id={`role-error-${row.id}`}
                        className="mt-2 text-sm text-red-600"
                      >
                        {rowErrors.role}
                      </p>
                    ) : null}
                  </div>

                  <div className="relative flex flex-col md:items-end">
                    <span
                      aria-hidden="true"
                      className="mb-1 hidden text-sm font-medium md:block md:invisible"
                    >
                      Action
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteClick(row.id)}
                      disabled={!canDelete}
                      className={`inline-flex min-h-11 w-full items-center justify-center rounded-xl border px-4 py-3 text-sm font-medium transition md:w-auto disabled:cursor-not-allowed disabled:opacity-50 ${
                        isConfirmingDelete
                          ? "border-red-300 bg-red-50 text-red-700 focus:ring-4 focus:ring-red-100"
                          : "border-red-200 text-red-600 hover:bg-red-50 focus:ring-4 focus:ring-red-100"
                      }`}
                    >
                      Delete
                    </button>

                    {isConfirmingDelete ? (
                      <div className="mt-2 w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-lg md:absolute md:left-auto md:right-0 md:top-full md:z-20 md:w-64 md:min-w-[16rem]">
                        <p className="text-sm font-medium text-slate-800">
                          Delete this row?
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          This action removes the current input and selection.
                        </p>
                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(row.id)}
                            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700 focus:ring-4 focus:ring-red-100"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelDelete}
                            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:ring-4 focus:ring-slate-100"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleAddRow}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50 focus:ring-4 focus:ring-slate-200"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="mr-2 h-4 w-4"
            >
              <path
                d="M10 4.16699V15.8337M4.16669 10.0003H15.8334"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            Add Row
          </button>

          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 focus:ring-4 focus:ring-slate-300"
          >
            Submit
          </button>
        </div>
      </form>

      <div className="mt-10 space-y-8">
        {submittedRows.length > 0 ? (
          <section>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Submitted Preview
                </h2>
                <span className="w-fit rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                  {submittedRows.length} Rows
                </span>
              </div>

              <div className="space-y-2">
                {submittedRows.map((row, index) => (
                  <div
                    key={`h3-${row.id}`}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-3"
                  >
                    <h3 className="text-sm font-semibold text-slate-900">
                      Row {index + 1}: {row.text.trim() || "No input added"}
                    </h3>
                    <h3 className="mt-1 text-sm font-medium capitalize text-slate-600">
                      {row.role || "No selection made"}
                    </h3>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section>
          <div className="rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
            <h2 className="mb-5 text-center text-xl font-semibold text-slate-900 sm:text-2xl">
              Submitted Form State in Table Format
            </h2>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead className="bg-slate-900">
                    <tr>
                      <th className="px-5 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-slate-100">
                        Row
                      </th>
                      <th className="px-5 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-slate-100">
                        Input Value
                      </th>
                      <th className="px-5 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-slate-100">
                        Select Value
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {submittedRows.length > 0 ? (
                      submittedRows.map((row, index) => (
                        <tr
                          key={`table-${row.id}`}
                          className="border-t border-slate-200 odd:bg-white even:bg-slate-50"
                        >
                          <td className="px-5 py-4 text-sm font-medium text-slate-700">
                            {index + 1}
                          </td>
                          <td className="px-5 py-4 text-sm text-slate-700">
                            {row.text.trim() || "-"}
                          </td>
                          <td className="px-5 py-4 text-sm capitalize text-slate-700">
                            {row.role || "-"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="3"
                          className="px-5 py-10 text-center text-sm text-slate-500"
                        >
                          Please submit the form to see the saved state here.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
