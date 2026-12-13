# EduBridge Dashboard Page Rules

These rules refine `MASTER.md` for the school administration dashboard at `/erp`.

## Layout

- Keep the established RTL navigation shell and the right-side workspace hierarchy.
- Use the available content width up to 1460px. Preserve the compact dashboard rhythm.
- At desktop widths, show four summary metrics in one row and related charts in two columns. Collapse to two KPI columns on tablet and one on narrow phones.
- Keep the title and key actions at the top, followed by metrics, charts, and the review queue.

## Data presentation

- Lead with counts and amounts that support a school decision: students, revenue, expenses, and approvals.
- Use blue for the main series, neutral slate for comparison, green for positive completion, amber for review, and red for exceptions.
- Label chart series and table states in text. Never suggest that demo or stored sample values are live telemetry.
- Keep amounts and identifiers left-to-right using `.num-ltr`.

## Dashboard interactions

- Use the blue primary button for the main next action; keep reporting links outlined.
- Mark the current navigation link with `aria-current="page"` and preserve visible keyboard focus.
- Keep row actions and filtering close to the records they affect.
- Avoid reveal effects, animated counters, or chart motion that slows scanning.
