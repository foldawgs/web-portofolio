# 3D Laptop Portfolio

**Status** — Draft for review  
**Reference** — [Ida’s Gameboy](https://idas-gameboy.netlify.app/)  
**Primary audience** — Recruiters, prospective clients, and collaborators viewing the portfolio on desktop or mobile.

## Product goal

Build an interactive portfolio staged on a softly lit 3D studio floor. The visitor explores an original laptop, activates its screen, and browses work through an interface on the display. A visitor who arrives looking for a project or contact details can also go straight there from a persistent page control.

The signature moment is the camera moving from an angled view of the laptop and desk to a head-on view of the display. The interface should appear attached to the same physical screen throughout the move.

**Draft assumptions.** The laptop starts open. A contemporary laptop with a matte shell, dark keys, and a subtle status light is the starting point. The first release uses the owner's own work, portrait or avatar, branding, and contact links. The exact laptop silhouette, materials, screen styling, portfolio content, and implementation stack are open decisions.

## Reference analysis

| What I observed | How it informs the laptop |
| --- | --- |
| A dark quick-start overlay introduces drag and glowing hotspots, then a single Start button reveals the scene. | Put the scene on screen early with a short interaction hint and one primary **Open laptop** action. |
| The scene fills the viewport. An elevated three-quarter angle shows the bulky monitor and base, a detached keyboard, a wired joystick, an upright side unit, and a steaming mug. The desk fades into a dark background. | Frame one integrated laptop as the hero. Let the keyboard, trackpad, and hinge establish its silhouette. Keep props low and sparse. |
| Amber underlighting and green LEDs make the gray-green casing readable. Blinking eyes, a waveform, floating points of light, and steam animate otherwise still objects. | Use warm light on the desk, green spill from the screen, and a small idle display animation. Give actionable controls a visible label or focus treatment so they read differently from decorative LEDs. |
| Clicking the main monitor moves the camera to a close-up with the physical bezel still visible. A separate back arrow restores the wide shot. The bottom-left menu shortcuts lead into the same experience. | Give the screen and power button one shared destination. Use the same camera move for **Projects** and **About** shortcuts, with the chosen panel open when the camera arrives. Keep **Back to scene** outside the display surface. |
| Inside the monitor, a green-yellow grid, illustrated icons, a taskbar, and thickly outlined windows make the portfolio feel like an older desktop. Clicking a project folder opens a detail window with an image, summary, and skill labels. | Keep the quick path from project list to detail. Use original icons and clear typography. A grid of project cards or a simple launcher can serve the same purpose. |
| The browser showed a full-viewport canvas, a `gameboy.glb` request, and several MP4 requests. A project card credits Three.js, JavaScript, and Blender. The canvas desktop's controls were absent from the browser accessibility snapshot. | Use a custom 3D scene with a live, semantic portfolio UI. Keep keyboard access, focus, and content separate from the rendering engine. |
| Resizing the active desktop to 390 × 844 CSS pixels clipped the focused window at both edges. This was a viewport resize in the desktop browser session. | Make portrait browsing a first-class layout with full-width content, scrollable panels, and a back control that stays in reach. |

The site was inspected in a browser at 1280 × 800 and at a narrow viewport. The asset and technology notes come from loaded resource names and visible credits. Exact camera parameters and screen compositing details remain unknown. [Live reference](https://idas-gameboy.netlify.app/)

## First release

| Area | Required behavior |
| --- | --- |
| Desk | Full-viewport scene with an open laptop, an idle display, one or two props, and a compact menu. Drag is optional exploration. The laptop and its primary action are visible in the starting frame. |
| Screen focus | Clicking or tapping the display or labeled power control opens the desktop. A camera move aligns the view with the screen as the idle artwork crossfades to the portfolio. **Back to scene** fades the interface out and eases the camera back to the previous orbit angle. |
| Appearance | A Light/Dark control changes the scene and portfolio with a circular reveal centered on the toggle. The chosen mode persists across visits. |
| Portfolio desktop | **Projects**, **About**, and **Contact** are discoverable by name. Projects opens a list of entries. Each opens a preview, summary, role or contribution, technologies, and applicable live or source links. About contains a short bio. Contact provides the owner's preferred public links. |
| Direct browsing | Shared project links load a responsive project page. If 3D fails, **View projects** provides access to the same content. |
| Fallback | When the 3D scene is loading, unavailable, or interrupted, the portfolio remains reachable. The fallback has the same projects and navigation, with an optional static laptop image. |

Later candidates include a hinged opening animation, optional prop interactions, and additional desktop apps.

## 3D art direction and asset brief

### Laptop and desk

- Model an open clamshell with a readable display bezel, actual hinge geometry, separated keycaps or grouped key rows, a recessed trackpad, vent details, and a small power/status area. Place an original badge near the palm rest. Use a bevel on major edges so they catch light in the wide shot.
- Use a matte shell, textured keys, and subtly reflective display glass. Compare anodized metal and soft-touch plastic in the lighting study. Keep the glass glare away from body copy in focused mode.
- Put the laptop directly on a seamless matte studio floor. Leave space around the lid and hinge. Offset the floor lamp behind and to the right on wide layouts and omit its geometry on narrow and portrait layouts.
- Export the original model as a compressed glTF asset. Keep a separate screen surface and name the screen anchor, power hotspot, hinge pivot, and status LED so the camera and interactions can be attached reliably. Keep the keyboard grouped and reuse materials across repeated geometry.

### Lighting and atmosphere

- Use warm accent light near the lamp and cooler fill across the graphite shell. Fade the distant studio floor into the background with haze, keeping enough tonal separation to read the lid outline in both themes.
- Add contact shadows under the laptop feet and keys and a softer shadow across the floor. Preserve roughness differences between the matte floor, satin shell, textured keys, and glass as the visitor orbits.
- Use a faint mint reflection from the display on the keyboard deck and a small highlight on the bezel. Keep glow localized to the lamp and status light. In screen focus, protect the text from glare and keep the display's brightness steady during the camera move.
- Stage depth with slowly drifting particles at different distances, a soft haze behind the laptop, and the lamp offset on wide layouts. The eyes blink, track the pointer, and briefly doze every 30 seconds. Between naps, the face bobs with smiling eyes and matching music notes on either side. Respect reduced motion.
- Review the lighting from the front, sides, and back. The laptop silhouette and contact shadows should read from all angles. Check once with glow disabled to verify that lighting, shadows, and materials provide depth on their own.

### Camera and input

| State | Framing and input |
| --- | --- |
| Desk | Start at an elevated three-quarter angle. Drag horizontally for a continuous 360° orbit. Clamp vertical movement so the camera stays above the floor. Keep the page's Open laptop button available from behind the display. |
| Entering screen | Ease the camera position and look target to a pose calculated from the screen's world position and normal. Prototype a move around 0.8–1.2 seconds. Suspend orbit and scene picking during the move. A back action can interrupt it. |
| Screen focused | Match the camera to the display plane, then show labeled Projects, Profile, Experience, Resume, and Contact shortcuts. The dock also launches a portfolio terminal. Each app opens an independent window with animated opening, closing, minimizing, and restoring. Window content scrolls below the title bar. Resume offers a PDF download. |
| Desktop extras | Search opens from the menu bar or Ctrl+K / Command+K and finds apps, projects, and skills. Project case files include screenshots or placeholders, role, decisions, and outcome. Contact exposes an editable availability line, email, and social links. The companion reacts briefly to desktop actions and return visits. |
| Dock | Each icon has a hover and keyboard-focus label. Selecting a background window brings it forward. Selecting the front window minimizes it. Show Desktop minimizes all windows, Settings opens Control Center, and Trash closes the open windows. The laptop desktop uses Inter. |
| Returning | Restore the visitor's previous desk angle. Close a project panel before leaving the screen when Escape is pressed. The explicit back control always returns to the desk. Restore focus to the triggering control when available. |

Separate a click from a drag using pointer movement and pointer cancellation. Desktop users get hover and focus feedback. Touch users get a labeled action and pressed feedback without depending on hover. The screen mesh and its accessible page button should call the same action.

### Screen rendering

Use a flat display plane with a known aspect ratio and a matching UI anchor. In desk mode, render a lightweight idle display on the laptop. During the camera move, use a screen-aligned preview of the desktop. Once the camera settles, align the live HTML interface to the same screen bounds. Match its wallpaper, brightness, and scale to the preview so the handoff feels continuous. On narrow screens, the focused interface can expand to the viewport with a small laptop frame or header cue. Use the same content and navigation state in 3D, focused, and direct-browse layouts.

Prototype this handoff using a placeholder laptop and one project window before spending time on modeling. The test is whether the display looks attached to the lid as the camera moves and whether the resulting UI remains sharp, clickable, and scrollable.

## Frontend architecture and coding standards

### Atomic design

Organize UI by responsibility and reuse. Pages compose templates, templates arrange organisms, and organisms combine molecules and atoms. Molecules combine atoms. Allow a higher level to use simpler primitives directly when that keeps the composition clear.

| Level | Role | Portfolio examples |
| --- | --- | --- |
| Atoms | Accessible visual primitives with a small, reusable interface. | Button, icon button, link, badge, focus indicator. |
| Molecules | Small groups of primitives that serve a single task. | Desktop shortcut with icon and label, window title bar with a close button, project link group. |
| Organisms | Self-contained interface sections built from primitives and molecules. | Desk navigation, project browser, project detail window, contact panel. |
| Templates | Layout and placement for supplied sections and content. | Desk layout, focused desktop layout, direct portfolio layout. |
| Pages | Route entry points that compose a template with content and connected feature behavior. | Portfolio home and shareable project detail. |

Keep the atomic hierarchy under `ui/`. Keep the scene model, camera, screen projection, and renderer lifecycle under `features/desk-scene/`. Keep project records and navigation state under `features/portfolio/`. Shared atoms and molecules depend on presentation tokens and primitives. They receive data and actions through props. Define color, typography, spacing, borders, and motion tokens once so the desktop and direct portfolio keep a consistent look.

Use shadcn/ui Button, Card, and Badge primitives within the atomic hierarchy. Bind their variants to the project's shared light and dark CSS tokens.

### Component and function boundaries

- **Declare functions at module scope.** Components should render from props, read view state through feature hooks, and pass named handlers to controls. Put event handler declarations, data transformations, and calculations outside component bodies. Use named handler references in UI markup and avoid inline callbacks for handling UI events.
- **Use feature hooks or controllers for stateful behavior.** Keep screen entry and exit, pointer-drag classification, project selection, keyboard shortcuts, and focus restoration in the feature layer. A hook or controller may bind a handler to its current state and expose it to the view. Keep small values such as a menu's open state with its owning view or hook.
- **Keep the scene lifecycle out of rendering.** Keep camera updates, picking, and animation frames in the scene layer. Use a single owner for each listener or animation loop and clean it up on teardown, replacement, or loss of the rendering context. Pass semantic events such as opening the laptop from the scene to the portfolio controller.
- **Define shared behavior once.** Scene hotspots, page buttons, and keyboard actions use the same feature actions. Store project content in one place so the laptop, direct links, and fallback all render the same records.
- **Use clear contracts and keep side effects explicit.** Name files, components, and functions by their purpose. Type component props, project records, and scene events using the chosen stack. Handle loading, ready, and failed states at the point that owns the work.

### Engineering acceptance criteria

- Review changed components for functions declared inside component bodies and inline UI event callbacks. Rendering tests verify that public controls call the expected named actions.
- Test camera and drag logic separately from the renderer. Cover drag suppression, entry interrupted by Back, and restoring the previous desk angle. Test project selection through both the laptop display and the direct portfolio.
- Verify that reopening the scene does not accumulate listeners or animation loops. Require the chosen formatter, linter, type checker, and test suite to pass before merging implementation changes.

## Responsive behavior and accessibility

- At desktop widths, fit the display with room for chrome and a persistent exit. At 320–430 CSS pixels in portrait, keep the laptop recognizable in the hero and show portfolio windows in a single-column layout. If a window needs more room, scroll vertically inside the content region.
- Use real buttons and links with names and visible focus states. All project, about, contact, close, and back actions are available with Tab and Enter. Hidden controls stay out of the tab order. Keep focused content readable at 200% browser zoom.
- Respect reduced motion with an immediate view change, static indicators, and no ambient loop. Cap render resolution and reduce visual effects when a device struggles to maintain frame rate.

## Verification and launch criteria

| Check | Pass condition |
| --- | --- |
| Desk to project | From a fresh desktop visit, the visitor can open the laptop, enter Projects, open a project, and return to the desk without reloading. The Projects shortcut opens the same list directly. |
| Camera and hit targets | Open the screen from front and rear views. The camera arcs to the screen without passing through the laptop or floor. A drag ending over the display never opens it. Back works during entry and after focus. |
| Portrait and resize | At 390 × 844 and 320 × 640, project content and exit controls stay on screen without horizontal scroll. Resize while a project is open and verify the same project remains available. Verify once on real touch hardware. |
| Keyboard, zoom, reduced motion | Browse deskside controls, a project, and its external links using keyboard alone. Verify visible focus, correct focus restoration, readable 200% zoom, and the reduced-motion open/back flow. |
| Fallback and content parity | Block the 3D asset or disable WebGL. The direct portfolio still opens, project URLs still resolve, and opening an external link keeps a way back to the corresponding project. |
| Performance | Initial prototype budgets are a 3 MB compressed 3D payload, at least 30 fps for the camera move on a representative mid-range phone, and a 2.5 s target for the direct portfolio's largest contentful paint on a throttled mobile profile. Record the device and test conditions before treating these targets as release gates. |

## Main risks and decisions

| Risk | Design decision |
| --- | --- |
| The wide laptop screen takes up less useful space on a portrait phone than it does on a desktop. | Fit the hero by viewport and switch to the responsive UI in screen focus when the scaled display would make text or controls too small. |
| The display looks detached during the switch to HTML. | Verify the screen anchor, camera pose, and preview handoff before final art. Use identical wallpaper bounds across both render paths. |
| The scene competes with portfolio content for load time. | Load the page controls and portfolio first. Load 3D separately and preserve direct access during loading or failure. |

## Open questions

1. What silhouette, finish, and accent color should the laptop use? The draft starts with a contemporary matte laptop.
2. Which projects should appear first, and which have screenshots, live links, or source links ready?
3. Which name, badge, and contact links should appear on the laptop and in the desktop?
4. Should the lid open on the first interaction? The draft starts with the lid open so the screen and keyboard are visible at entry.
