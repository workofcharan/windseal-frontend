# Windseal CRM color theme

Color reference for implementing the existing Windseal CRM palette with shadcn/ui. The values below use HSL channels (without `hsl()`) so they can be used with shadcn's `hsl(var(--token))` convention.

## Light theme tokens

```css
:root {
  --background: 225 100% 97%;       /* pale blue app canvas */
  --foreground: 230 46% 14%;        /* #101633 navy text */

  --card: 0 0% 100%;                /* white card surface */
  --card-foreground: 230 46% 14%;
  --popover: 220 60% 98%;           /* dialogs and popovers */
  --popover-foreground: 230 46% 14%;

  --primary: 247 71% 57%;           /* #5842df Windseal indigo */
  --primary-foreground: 0 0% 100%;
  --secondary: 224 67% 94%;         /* pale periwinkle */
  --secondary-foreground: 230 48% 24%;
  --muted: 225 48% 95%;
  --muted-foreground: 224 17% 43%;
  --accent: 228 100% 94%;            /* light blue highlight */
  --accent-foreground: 224 68% 34%;
  --destructive: 350 77% 59%;        /* #e64656 */
  --destructive-foreground: 0 0% 100%;

  --border: 224 42% 86%;             /* #cdd5ed family */
  --input: 224 42% 86%;
  --ring: 247 71% 57%;
  --radius: 0.625rem;

  --chart-1: 219 96% 56%;            /* #2465fa blue */
  --chart-2: 148 91% 35%;            /* #08a555 green */
  --chart-3: 255 65% 56%;            /* #6541dc violet */
  --chart-4: 28 91% 49%;             /* #eb760b orange */
  --chart-5: 169 90% 34%;            /* #0ba585 teal */

  --sidebar-background: 218 76% 12%;  /* #081937 deep navy */
  --sidebar-foreground: 0 0% 100%;
  --sidebar-primary: 247 71% 57%;
  --sidebar-primary-foreground: 0 0% 100%;
  --sidebar-accent: 218 68% 24%;
  --sidebar-accent-foreground: 0 0% 100%;
  --sidebar-border: 217 54% 29%;
  --sidebar-ring: 190 94% 60%;        /* #39d6fc cyan brand mark */
}
```

## Brand and surface reference

| Use | Hex |
|---|---|
| Primary indigo | `#5842df` |
| Primary gradient | `#8773ff` → `#5741da` → `#3933b8` |
| Brand cyan | `#39d6fc` |
| Sidebar gradient | `#081937` → `#102b60` → `#11498c` |
| Main text | `#101633` |
| Canvas gradient | `#e1ebff` → `#f3f4ff` → `#dfe6ff` |
| Panel | `#ffffff` at roughly 65% opacity |
| Table header | `#dfe7ff` |
| Grid lines | `#dfe4f4` |
| Positive / success | `#08a555` |
| Warning | `#eb760b` |
| Destructive / overdue | `#e64656` |

## Status colors

| Meaning | Background | Text |
|---|---|---|
| Success (paid, customer, completed, active) | `#c2f5e0` | `#116446` |
| Warning (medium, qualified, partially paid) | `#ffe9c5` | `#774111` |
| Attention (pending, high, lost) | `#ffdede` | `#941e38` |
| Neutral / default | `#e6e4ff` | `#4632af` |

## Notes

- Keep the main page canvas light and use the deep navy gradient for the sidebar.
- Use indigo for selected navigation, primary actions, focus rings, and links.
- Keep status text and icons alongside color so status meaning remains clear without color perception.
- The current UI uses translucent panels and soft blue/lavender shadows; shadcn components can use solid white surfaces if backdrop blur or alpha surfaces are not desired.
