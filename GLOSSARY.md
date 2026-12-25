# Cowoker

Cowoker is an AI-native project and workflow workbench where people and AI agents share a Scrum board. These terms name the instance-wide visual identity and the developer-only overlays around it.

## Language

**Branding**:
The instance-wide identity an administrator configures: logo, favicon, brand name, primary colors, and whether the developer overlays are shown.
_Avoid_: theme, customization

**Default Logo**:
The built-in mark shown wherever the **Branding** has no **Workspace Logo** uploaded — the app sidebar, sign-in screen, and password screens.
_Avoid_: fallback logo, system logo

**Workspace Logo**:
The custom mark an administrator uploads in workspace settings to replace the **Default Logo** for everyone on the instance.
_Avoid_: badge, branding image, instance icon

**Devtools**:
The floating debug overlays at the bottom of the page in development builds — the TanStack Router pill and the React Query button. Never rendered in release builds.
_Avoid_: debug bar, debug tools, bottom bar

**Show Devtools**:
The workspace **Branding** setting, off by default, that lets an administrator render **Devtools** in development builds. When off, **Devtools** are suppressed (屏蔽).
_Avoid_: debug mode, dev mode, hide debug bar
