# Windseal Hardware CRM — Design Document

## 1. Product overview

Windseal Hardware CRM is a single-page, browser-based CRM for a small sales team. It brings sales records, contacts, companies, leads, deals, tasks, calendar events, conversations, reports, products, and account settings into one interface. The current implementation is a static front end built with HTML, CSS, and vanilla JavaScript.

## 2. Product goals

- Give the team a quick view of sales, order counts, customer totals, and outstanding balances.
- Keep customer and sales activity easy to find and update.
- Support common CRM work such as tracking leads, progressing deals, and scheduling follow-ups.
- Make key information available through search, reports, and CSV export.
- Remain usable on desktop, tablet, and mobile screens.

## 3. Users and primary tasks

**Primary users:** sales representatives and sales managers at Windseal Hardware Industries.

Typical tasks include:

1. Review sales performance and outstanding balances by date range and branch.
2. Find a customer, contact, company, or deal.
3. Add or update a lead, deal, task, product, or sales record.
4. Check upcoming and overdue tasks, then schedule a follow-up.
5. Review sales and team reports and export visible data.
6. Update profile and organization preferences.

## 4. Information architecture

The left navigation contains the following areas:

| Area | Purpose |
|---|---|
| Dashboard | Sales KPIs, trend, branch mix, outstanding ageing, customer summary |
| Sales | Sales, quotations, invoices, and payment records |
| Contacts | People and their company, contact details, status, and owner |
| Companies | Organizations and their industry, location, owner, and status |
| Leads | Lead source, qualification status, and owner |
| Deals | Opportunities shown in Kanban or list form |
| Tasks | Assigned work with due dates, priority, and completion status |
| Calendar | Tasks arranged by day, week, or month |
| Inbox | Customer and prospect conversations |
| Reports | Sales, leads, deals, activities, and team performance |
| Products | Product and service catalogue, price, stock, and status |
| Settings | Organization, users, pipeline, fields, automation, integrations, notifications, data, and billing preferences |
| My Profile | Current user's personal and role details |

## 5. Core screen design

### Dashboard

The dashboard begins with branch and date filters. Five KPI cards show invoice value, order count, customer count, outstanding value, and overdue value. Below them are a sales trend chart, branch sales distribution, and outstanding ageing chart. A customer table summarizes sales and balances and provides access to matching sales records.

### Record lists

Sales, contacts, companies, leads, tasks, and products use tables with actions to add or edit records. Relevant sections add status tabs, filters, counters, pagination, or CSV export. Deals support both Kanban and list views.

### Calendar and inbox

The calendar supports day, week, and month views for tasks. The inbox uses a conversation list, category tabs, message history, and a message composer.

### Reports and settings

Reports combine summary cards, charts, and tables. Settings use a category navigation beside the selected form or preference details.

## 6. Visual design system

- **Brand:** Windseal Hardware CRM, with a geometric windseal mark.
- **Primary color:** indigo/purple (`#5842df`), with blue accents and a dark navy sidebar.
- **Canvas:** pale blue and lavender background; translucent white panels provide grouping.
- **Typography:** Segoe UI with Arial fallback; compact, readable labels and clear page headings.
- **Components:** rounded cards, compact tables, pill statuses, icon buttons, tabs, modal dialogs, and toast feedback.
- **Charts:** custom CSS bars and donut charts with a consistent multi-color palette.
- **Responsive behavior:** collapsible sidebar and two-column cards at tablet widths; single-column charts and boards and a full-width search at narrow widths.

## 7. Interaction patterns

- Hash-based navigation selects the current CRM section.
- Global search matches record text and offers direct editing of a result.
- Add and edit actions open modal forms; saving updates the current view and shows a toast.
- Table exports download visible table rows as CSV.
- Dashboard filters recalculate the displayed metrics and charts.
- The task alert opens a list of open tasks.
- Profile and settings forms save changes in the browser.

## 8. Data and persistence

The app currently seeds representative demo data in the browser and stores changes in `localStorage` under `windsealCRM`. Data is local to the browser profile and is not synchronized between users or devices. The dashboard uses sample dates around October 2026. This is a prototype data model, not a connected production CRM backend.

Core record types include sales, contacts, companies, leads, deals, tasks, products, profile, settings, and inbox messages. Sales include customer, amount, status, date, branch, outstanding, overdue, type, and balance date. Other record fields are defined per section in the app.

## 9. Accessibility and usability considerations

- Use semantic buttons, links, headings, forms, and table elements.
- Preserve visible keyboard focus and ensure controls have accessible names.
- Keep status meaning available as text, not color alone.
- Ensure chart data also has a textual or tabular equivalent.
- Maintain sufficient contrast for text on translucent panels and colored status badges.
- On small screens, keep tables horizontally scrollable and controls reachable without requiring hover.

## 10. Out of scope for the current implementation

- Authentication, roles enforcement, and multi-user access control.
- Server-side persistence, backups, synchronization, and audit history.
- Live email, messaging, payment, accounting, or calendar integrations.
- Automated notifications and workflow execution.
- Production analytics or verified financial reporting.

## 11. Success criteria

- A user can navigate between all CRM areas and understand the current section.
- A user can find, add, edit, and export relevant records using the available controls.
- Dashboard filters update the visible sales summaries consistently.
- The main navigation, forms, and data views remain usable at desktop and mobile widths.
- Changes persist after reloading the same browser profile.

## 12. Future design decisions

Before production use, define the authoritative data model and API, user permissions, currency and date conventions, integration requirements, backup and retention policies, and how dashboard figures should reconcile with accounting records.
