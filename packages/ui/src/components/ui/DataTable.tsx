"use client";
import { useState } from "react";
import { Pagination } from "./Pagination";
export function DataTable({
  caption,
  columns,
  rows,
  pageSize = 5,
}: {
  caption: string;
  columns: string[];
  rows: readonly (readonly string[])[];
  pageSize?: number;
}) {
  const [sort, setSort] = useState({ index: -1, asc: true }),
    [page, setPage] = useState(1);
  const size = Math.max(1, pageSize),
    pages = Math.max(1, Math.ceil(rows.length / size)),
    shown = Math.min(page, pages);
  const sorted =
    sort.index < 0
      ? [...rows]
      : [...rows].sort(
          (a, b) =>
            a[sort.index].localeCompare(b[sort.index], undefined, {
              numeric: true,
            }) * (sort.asc ? 1 : -1),
        );
  return (
    <div>
      <div className="ux-scroll">
        <table className="ux-table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th
                  key={c}
                  scope="col"
                  aria-sort={
                    sort.index === i
                      ? sort.asc
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSort({
                        index: i,
                        asc: sort.index === i ? !sort.asc : true,
                      });
                      setPage(1);
                    }}
                  >
                    {c}{" "}
                    <span aria-hidden="true">
                      {sort.index === i ? (sort.asc ? "↑" : "↓") : "↕"}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice((shown - 1) * size, shown * size).map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p role="status">No records match.</p>}
      {pages > 1 && (
        <Pagination page={shown} pages={pages} onChange={setPage} />
      )}
    </div>
  );
}
