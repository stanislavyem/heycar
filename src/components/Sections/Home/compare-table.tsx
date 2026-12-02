const columns = ["CarPal", "You", "Dealership", "Broker"];

const rows = [
  { label: "Who represents you", cells: ["We work for you. Never the dealer", "You", "The dealer", "A broker"] },
  { label: "Vehicle selection", cells: ["Top-value cars matched to your needs and budget", "Search sites and visit dealers", "Dealer inventory only", "Finds cars for you"] },
  { label: "Vehicle insights", cells: ["AI-powered vehicle analysis", "Research it yourself", "Dealer-provided report", "Varies"] },
  { label: "The price", cells: ["Negotiated out-the-door price in writing", "CWhatever you negotiate, plus fees", "Dealer-set price, plus fees", "Negotiated price, plus fees"] },
  { label: "Hidden fees", cells: ["Flagged and disputed", "You spot and challenge them", "Often non-negotiable", "Depends"] },
  { label: "What you pay", cells: ["$499 — only if you buy or lease", "Your time", "Built into the price", "Broker fee or commission"] },
];

export function CompareTable() {
  return (
    <>
      <div className="hidden border border-border bg-surface md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr>
              <th className="w-[22%] p-4" scope="col"><span className="sr-only">Option</span></th>
              {columns.map((column, i) => (
                <th key={column} scope="col" className={"p-4 text-sm font-semibold uppercase tracking-wider " + (i === 0 ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-border align-top">
                <th scope="row" className="p-4 font-semibold">{row.label}</th>
                {row.cells.map((cell, i) => (
                  <td key={i} className={"p-4 " + (i === 0 ? "bg-secondary font-semibold" : "text-muted-foreground")}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-6 md:hidden">
        {rows.map((row) => (
          <div key={row.label} className="border border-border bg-surface">
            <h3 className="border-b border-border p-4 font-display text-xl">{row.label}</h3>
            <dl>
              {row.cells.map((cell, i) => (
                <div key={columns[i]} className={"border-b border-border p-4 last:border-b-0 " + (i === 0 ? "bg-secondary" : "")}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{columns[i]}</dt>
                  <dd className={"mt-1 " + (i === 0 ? "font-semibold" : "")}>{cell}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  );
}
