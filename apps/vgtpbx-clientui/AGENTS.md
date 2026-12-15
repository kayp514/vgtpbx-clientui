# Agent rules for @vgtpbx/clientui

## Frontend

- UI is shadcn/ui and Tailwind only. Do not add a new UI package or component library.
- Use semantic theme tokens (`bg-background`, `text-muted-foreground`, `bg-primary`, ...).
  No raw hex colors and no raw palette classes like `bg-blue-500`. Theme variables live in
  `app/globals.css`.
- Add and compose components with the shadcn CLI, not hand-built markup. From the repo root,
  pass the app directory: `pnpm dlx shadcn@latest <command> -c apps/vgtpbx-clientui`.
- Auth screens (sign-in, sign-up, password reset) belong to TernSecure (TAS), not this app.

## Agent skills

Custom skills we write go in `.claude/skills/` at the repo root and are committed.
