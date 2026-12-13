export function Comparison({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: { feature: string; values: string[] }[];
}) {
  return (
    <div className="ux-scroll" role="region" aria-label={caption} tabIndex={0}>
      <table className="ux-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Feature</th>
            {columns.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.feature}>
              <th scope="row">{r.feature}</th>
              {r.values.map((v, i) => (
                <td key={columns[i]}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
