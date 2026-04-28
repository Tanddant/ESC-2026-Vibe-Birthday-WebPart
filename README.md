# Birthday Web Part

> **Note:** This repository is a live sample built entirely through vibe coding with [Claude Code](https://claude.com/claude-code) — no code was written by hand. It was created for a session at **[European Collaboration Summit 2026](https://collabsummit.eu)** to demonstrate just how far you can get by describing what you want and letting an AI agent do the implementation.

---

## What it does

A SharePoint Framework (SPFx) web part that surfaces upcoming employee birthdays from Microsoft 365 user profiles.

- **Upcoming birthdays** — shows the next N birthdays across your organisation, sorted by days until the event, with a configurable count (1–20) via the property pane
- **Today callout** — birthdays happening today are grouped separately and visually highlighted
- **Profile photos** — each card shows the user's Microsoft 365 profile photo, loaded lazily on render so only the visible cards make a request
- **Set your own birthday** — a panel lets the current user read and update the `birthday` field on their own profile, or opt out by clearing it
- **24-hour cache** — birthday data is cached in `localStorage` and only refreshed after 24 hours, or immediately when the current user updates their own birthday

## How it works

- Built on **SPFx 1.22** with React 17 and Fluent UI 8
- Uses **PnP.js v4** (`@pnp/graph`) to talk to Microsoft Graph, with batching enabled so birthday lookups for all users are grouped into chunks of 20 requests per single HTTP call
- Only fetches **active accounts** (`accountEnabled eq true`) and only fetches **photos for users who have a birthday set**, keeping API usage lean
- Photo fetching sits outside the batch layer — Graph encodes binary responses as base64 in batch payloads, which PnP's `getBlob()` cannot consume

## Prerequisites

- Node.js 22
- A Microsoft 365 tenant with SharePoint
- The Graph API permission `User.Read.All` granted to the SharePoint Online Client Extensibility Web Application Principal (or equivalent app registration)

## Getting started

```bash
npm install
heft start
```

Then follow the standard SPFx workbench flow to test against your tenant.

## Property pane

| Setting | Default | Description |
|---|---|---|
| Number of upcoming birthdays to show | 5 | How many birthday cards to display (1–20) |

## Solution

| | |
|---|---|
| Author | Dan Toft |
| SPFx version | 1.22.2 |
| Compatibility | SharePoint Online |
