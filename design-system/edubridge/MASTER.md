# EduBridge Design System

## Product

EduBridge is an Arabic-first school ERP for private and international schools and education groups. The brand idea is connection: school teams, learners, families, finance, and operations work through one coherent system. Keep the established EduBridge name and bridge-and-cap mark.

## Visual direction

- Use a clear, calm enterprise interface with a light default theme and a compact 8px spacing rhythm.
- Use RTL for Arabic layouts. Keep numbers and Latin identifiers isolated with the existing `.num-ltr` utility.
- Keep data dense but scannable: clear page heading, compact filters, summary metrics, then detailed records.
- Use Lucide icons consistently. Do not use emoji as interface icons.
- Reserve motion for brief state feedback. Avoid decorative movement in operational screens and honor `prefers-reduced-motion`.

## Brand colors

The default palette follows the existing logo and CSS theme. Green communicates success and progress; blue carries navigation and primary actions.

| Role | Value | Existing token |
| --- | --- | --- |
| Primary blue | `#1546D6` | `--primary` |
| Primary hover | `#0E32A3` | `--primary-dark` |
| Supporting blue | `#2563EB` | `--primary-light` |
| Success green | `#059669` | `--accent` |
| Deep ink | `#0B1220` | `--ink` |
| Page background | `#F5F7FB` | `--bg-page` |
| Surface | `#FFFFFF` | `--bg-surface` |
| Subtle surface | `#F8FAFC` | `--bg-subtle` |
| Main text | `#0B1220` | `--text-dark` |
| Secondary text | `#334155` | `--text-mid` |
| Muted text | `#52627A` | `--text-light` |
| Border | `#DDE5F0` | `--border` |
| Warning | `#D97706` | `--warning` |
| Destructive | `#DC2626` | `--danger` |

Use white text on primary blue. Use green for positive states with a pale green surface and dark green text; do not use white text on the default green. Keep warning amber and destructive red separate from the brand accent. School-selected themes remain supported through the existing CSS variables.

## Typography

- Default to **Readex Pro** for Arabic and mixed Arabic/Latin interface text, with **Plus Jakarta Sans** and system sans-serif fallbacks.
- Keep the existing school font selector and available font-size settings.
- Use clear weight and size hierarchy; keep dense labels readable and avoid long all-bold headings.

## Components and interaction

- Cards use white surfaces, a fine neutral border, 14–16px corners, and restrained shadows.
- Primary actions use brand blue; secondary actions use a quiet outline. Status colors must also have text or icons, not color alone.
- Provide visible keyboard focus, descriptive accessible names, and a selected/current state for navigation.
- Keep interactive targets comfortably sized, especially in navigation and mobile headers.
- Use short 140–220ms transitions for hover and state feedback. Disable non-essential motion when reduced motion is requested.

## Copy

Use direct, confident Arabic that explains school work in familiar terms. Describe concrete outcomes and connected workflows. Avoid inflated claims such as “revolutionary” in product UI; use “نقلة جديدة في إدارة المدارس” only as campaign language.
