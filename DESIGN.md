# uCertify Creator Area — Design System Specification

> **Source of Truth:** Creator Area (`item-bank.html` & `index.html`)  
> **Mandatory Standard:** **100% Bootstrap 5.3 utilities only.** Strict **0 inline `style="..."`** attributes.  
> **Global Font:** **Inter** font family (`'Inter', sans-serif`, `wght@400;500;600;700`).

---

## 1. Global Typography & Foundations

### Base Font Setup
- **Inter** Google Font is loaded globally and applies to all elements:
  ```html
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  ```
- **Rule:** Never use browser defaults or secondary font families (e.g., Arial, Roboto, Times).
- **Rule:** Never write inline `style="font-size: ..."` or `style="font-family: ..."`. Use Bootstrap 5.3 typography utility classes exclusively.

### Typography Scale

| Token / Class | Pixel Equivalent | Font Weight | Typical Use Case |
| :--- | :--- | :--- | :--- |
| `h4`, `fs-5 fw-bold` | 20px / 1.25rem | `700` (`fw-bold`) | Main page headers |
| `h5`, `fs-6 fw-bold` | 16px / 1.0rem | `700` (`fw-bold`) | Modal titles, card headers |
| Default Body | 14.5px – 15px | `400` (`fw-normal`) | Standard question prompt, options |
| `small`, `.small` | 13.5px – 14px | `400` / `500` (`fw-medium`) | Subtitles, input labels, table cell data |
| Micro / Badge | 11px – 12px | `600` (`fw-semibold`) | Item GUID pills, status badges, activity tags |

---

## 2. Universal Modal Design Specification & Rules

> [!IMPORTANT]
> **Foundational Standard:** Every modal dialog across all creator experiences, reports, and administrative tools must adhere strictly to these universal layout, header, body, and CTA button rules.

### A. Modal Architecture Anatomy

```
┌────────────────────────────────────────────────────────┐
│  Modal Title Text                                   ✕  │  ← HEADER (py-2.5 px-3 border-bottom)
│  Concise context subtitle (optional)                   │    Strictly NO avatar / icon circles
├────────────────────────────────────────────────────────┤
│                                                        │
│  [ Focused Content / Direct Input Only ]               │  ← BODY (p-3)
│  (No redundant alerts, no verbose rubric lists)        │    Simplified, single-decision focus
│                                                        │
├────────────────────────────────────────────────────────┤
│                           ┌──────────┐  ┌──────────┐   │  ← FOOTER (py-2.5 px-3 border-top)
│                           │  Cancel  │  │   Save   │   │    Right-aligned (gap-2)
│                           └──────────┘  └──────────┘   │    Strictly rounded-2 CTA pair
└────────────────────────────────────────────────────────┘
```

---

### B. Rule 1: Modal Shell & Geometry (`.modal-content`)
- **Corner Radius:** Strictly **`rounded-2`** (`border-radius: 6px` / `0.375rem`).
- **Elevation & Border:** Standard subtle border and drop shadow (`border shadow`).
- **Content Padding:** Padding on `.modal-content` is **strictly 0**. Internal spacing is strictly encapsulated in header, body, and footer.
- **Prohibited:** Never use `rounded-3`, `rounded-4`, or stadium/pill shapes (`rounded-pill`) on modal dialog cards.

---

### C. Rule 2: Modal Header (`.modal-header`)
- **Structure:**
  ```html
  <div class="modal-header border-bottom py-2.5 px-3 d-flex align-items-center justify-content-between">
    <div>
      <h5 class="modal-title fs-6 fw-bold text-dark mb-0">Modal Title</h5>
      <div class="text-secondary small mt-0.5">Concise context subtitle</div>
    </div>
    <button type="button" class="btn-close shadow-none" data-bs-dismiss="modal" aria-label="Close"></button>
  </div>
  ```
- **Strict Avatar & Icon Removal Policy:**
  - **NO avatar icon circles, squircle containers, or decorative status icons** in modal headers (e.g. no shield-check circles, no info badges, no warning triangles).
  - All headers are clean, text-first typographic presentations.
  - Subtitle is concise, muted (`text-secondary small mt-0.5`), and omitted if the title is self-explanatory.

---

### D. Rule 3: Modal Body & Radical Simplification (`.modal-body`)
- **Padding:** Standard **`p-3`** (compact and focused).
- **Core Principle: Radical Content Simplification:**
  - **Ask only what is needed:** Focus the modal directly on the single decision or input required.
  - **Zero Instructional Clutter:** Remove redundant instructional alert banners (e.g., *"Are you sure you want to perform quality audit for this item? Please select the revision version to audit"*). A clear field label like *"Select version to audit"* is cleaner and faster.
  - **Zero Checklist Bloat:** Do not render lists of quality rubrics, verification matrices, or standard checks inside confirmation modals unless the user explicitly requested detailed audit drilldowns.
  - **Zero Success State Bloat:** In success / completion screens, **never duplicate the same completion message across badges, titles, and paragraphs**.
    - Eliminate oversized badge pills (e.g., *"Quality Score: 100% Passed"*).
    - Eliminate redundant multi-line explanation paragraphs (e.g., *"All quality rubric checks passed without flags. Item is certified ready for publishing"*).
    - Provide exclusively: a subtle checkmark icon, a crisp title (*"Audit Completed Successfully"*), and the right-aligned action button (*"Done"*).
- **Form Controls:** Compact and uniform (`form-select-sm`, `form-control-sm`, `border-secondary-subtle rounded-1 shadow-none`).

---

### E. Rule 4: Modal Footer & Placement (`.modal-footer`)
- **Structure:**
  ```html
  <div class="modal-footer border-top py-2.5 px-3 bg-light bg-opacity-25 d-flex justify-content-end gap-2">
    <!-- Action buttons right-aligned -->
  </div>
  ```
- **Alignment:** Strictly **right-aligned** (`d-flex justify-content-end gap-2`).
- **Standard Spacing:** Standard 8px Bootstrap gap (`gap-2`).
- **Placement Constraint:** Action buttons must **NEVER** float centered in the modal body, and cancel buttons must **NEVER** float in the top header. They reside exclusively in `.modal-footer`.

---

### F. Rule 5: Call-to-Action (CTA) Buttons in Modals

All buttons in modal dialogs strictly follow the official uCertify two-button CTA standard:

```
┌────────────────────────┐      ┌────────────────────────┐
│                        │      │                        │
│      No / Cancel       │      │       Yes / Save       │
│                        │      │                        │
└────────────────────────┘      └────────────────────────┘
 [ Secondary / Dismiss ]          [ Primary / Confirm ]
 White bg, #0d6efd border,        Solid #0d6efd background,
 #0d6efd text, rounded-2          #ffffff text, rounded-2
```

#### 1. Design Tokens & Geometry

| Property | Secondary CTA (`No` / `Cancel` / `Close`) | Primary CTA (`Yes` / `Save` / Action) |
| :--- | :--- | :--- |
| **Visual Intent** | Negative, dismissal, non-destructive escape | Affirmative, commitment, execute action |
| **Background Color** | `#ffffff` (transparent in modal footer) | `#0d6efd` (`var(--bs-primary)`) |
| **Text Color** | `#0d6efd` (`var(--bs-primary)`) | `#ffffff` (`var(--bs-white)`) |
| **Border** | `1.5px solid #0d6efd` | `1.5px solid #0d6efd` |
| **Corner Radius** | Strictly `6px` / `0.375rem` (`rounded-2`) | Strictly `6px` / `0.375rem` (`rounded-2`) |
| **Font Weight** | `600` (`fw-semibold`) | `600` (`fw-semibold`) |
| **Padding** | `px-3.5 py-1.5` (~14px horizontal, ~6px vertical) | `px-3.5 py-1.5` (~14px horizontal, ~6px vertical) |
| **Shadow** | `shadow-none` | `shadow-none` |

#### 2. Implementation Markup

```html
<!-- Standard Two-Button Dialog / Confirmation Pair -->
<div class="modal-footer border-top py-2.5 px-3 bg-light bg-opacity-25 d-flex justify-content-end gap-2">
  <button type="button" 
          class="btn btn-outline-primary rounded-2 px-3.5 py-1.5 fw-semibold shadow-none" 
          data-bs-dismiss="modal">
    Cancel
  </button>
  <button type="button" 
          class="btn btn-primary rounded-2 px-3.5 py-1.5 fw-semibold shadow-none">
    Save
  </button>
</div>

<!-- Confirmation Prompt Pair (e.g. Delete, Re-Audit confirmation) -->
<div class="modal-footer border-top py-2.5 px-3 bg-light bg-opacity-25 d-flex justify-content-end gap-2">
  <button type="button" 
          class="btn btn-outline-primary rounded-2 px-3.5 py-1.5 fw-semibold shadow-none" 
          data-bs-dismiss="modal">
    No
  </button>
  <button type="button" 
          class="btn btn-primary rounded-2 px-3.5 py-1.5 fw-semibold shadow-none">
    Yes
  </button>
</div>

<!-- Single-Button Acknowledgment (Info, Complete, e.g. GUID Generated Successfully) -->
<div class="modal-footer border-top py-2.5 px-3 bg-light bg-opacity-25 d-flex justify-content-end gap-2">
  <button type="button" 
          class="btn btn-primary rounded-2 px-4 py-1.5 fw-semibold shadow-none" 
          data-bs-dismiss="modal">
    OK
  </button>
</div>
```

---

## 3. Modal Quick Audit Checklist

Before releasing or revising any modal, verify against this checklist:
- [ ] Modal shell is `<div class="modal-content rounded-2 border shadow">`.
- [ ] No `rounded-pill` on any modal button or card.
- [ ] No circular avatar badges or decorative icons in `.modal-header`.
- [ ] Title is clean `fs-6 fw-bold text-dark mb-0` with standard close button.
- [ ] Modal body contains no redundant instructional banners or unchecked lists; it asks directly for the input/choice.
- [ ] Modal footer uses `py-2.5 px-3 border-top bg-light bg-opacity-25 d-flex justify-content-end gap-2`.
- [ ] Secondary dismiss button uses `btn-outline-primary rounded-2 px-3.5 py-1.5 fw-semibold shadow-none`.
- [ ] Primary button uses `btn-primary rounded-2 px-3.5 py-1.5 fw-semibold shadow-none`.
- [ ] Zero inline styles (`style="..."` count must be strictly 0).

---

## 4. Item 3-Dot Dropdown Actions Menu Specification

Every question item in the Question Feed features a standard vertical ellipsis button (`<i class="bi bi-three-dots-vertical fs-6"></i>`) that exposes the canonical 9-action contextual workflow menu in strict order:

```html
<ul class="dropdown-menu dropdown-menu-end shadow-sm border rounded-2 p-1 small item-action-dropdown">
  <li><a class="dropdown-item py-1.5 px-3 d-flex align-items-center item-action-btn" href="#" data-action="open"><i class="bi bi-eye text-primary me-2"></i>Open</a></li>
  <li><a class="dropdown-item py-1.5 px-3 d-flex align-items-center item-action-btn" href="#" data-action="create"><i class="bi bi-stars text-primary me-2"></i>Create</a></li>
  <li><a class="dropdown-item py-1.5 px-3 d-flex align-items-center item-action-btn" href="#" data-action="show-log"><i class="bi bi-file-earmark-text text-secondary me-2"></i>Show Log</a></li>
  <li><a class="dropdown-item py-1.5 px-3 d-flex align-items-center text-danger item-action-btn" href="#" data-action="remove"><i class="bi bi-trash3 text-danger me-2"></i>Remove</a></li>
  <li><a class="dropdown-item py-1.5 px-3 d-flex align-items-center item-action-btn" href="#" data-action="todo"><i class="bi bi-card-checklist text-secondary me-2"></i>Todo</a></li>
  <li><a class="dropdown-item py-1.5 px-3 d-flex align-items-center item-action-btn" href="#" data-action="assign"><i class="bi bi-clipboard-check text-info me-2"></i>Assign</a></li>
  <li class="item-audit-menu-li"><a class="dropdown-item py-1.5 px-3 d-flex align-items-center item-action-btn item-audit-action-btn" href="#" data-action="audit"><i class="bi bi-shield-check text-success me-2"></i><span class="audit-action-text">Audit</span></a></li>
  <li><a class="dropdown-item py-1.5 px-3 d-flex align-items-center item-action-btn" href="#" data-action="ai-fix"><i class="bi bi-magic text-purple me-2"></i>AI Fix</a></li>
  <li><a class="dropdown-item py-1.5 px-3 d-flex align-items-center item-action-btn" href="#" data-action="tech-check"><i class="bi bi-link-45deg text-secondary me-2"></i>Tech Check</a></li>
</ul>
```

### Action Directory & Behavior

| # | Action | Icon Token | Action Behavior & Modal Target |
| :- | :--- | :--- | :--- |
| 1 | **Open** | `bi-eye text-primary` | Opens Authoring edit modal (`#itemAuthoringModal`) allowing edits to optional title, question prompt stem, solution rationale, and remediations. |
| 2 | **Create** | `bi-stars text-primary` | Triggers AI generation pipeline (`#itemAiFixModal`) with live multi-worker progress simulation. |
| 3 | **Show Log** | `bi-file-earmark-text text-secondary` | Opens item revision history timeline modal (`#itemLogModal`) detailing author edits and version count. |
| 4 | **Remove** | `bi-trash3 text-danger` | Opens confirmation modal (`#removeItemModal`) with item GUID, prompt preview, and `[ No ]` / `[ Yes ]` CTA buttons. |
| 5 | **Todo** | `bi-card-checklist text-secondary` | Toggles item `TODO` flag badge on the feed card and emits real-time toast feedback. |
| 6 | **Assign** | `bi-clipboard-check text-info` | Opens item assignment modal (`#assignItemModal`) to map item across lesson, section, activity type, pre-assessment, exam objective, and learning objective. |
| 7 | **Audit / Re-Audit** | `bi-shield-check text-success` | Opens simplified quality audit/re-audit modal (`#itemReAuditModal`) prompting version selection, running rubric scan, and confirming verification. **Lifecycle Rule:** Items not yet audited (`data-audited="false"`) display **"Audit"** under the 3-dot menu. Once the item has been audited for the first time (`data-audited="true"`), the menu action dynamically switches to **"Re-Audit"**. |
| 8 | **AI Fix** | `bi-magic text-purple` | Triggers AI item repair and enhancement pipeline (`#itemAiFixModal`). |
| 9 | **Tech Check**| `bi-link-45deg text-secondary` | Performs instant rubric validation check (formats, assets, schema) and displays toast confirmation. |

---

## 5. Success State & Icon Geometry Standards

### A. Geometrically Perfect Circular Badges
- **Constraint:** Any circular icon badge (e.g., green checkmark circle in audit or GUID success confirmation) must maintain equal width and height:
  ```css
  .success-icon-circle {
    width: 56px;
    height: 56px;
    min-width: 56px;
    min-height: 56px;
    max-width: 56px;
    max-height: 56px;
    aspect-ratio: 1 / 1;
    border-radius: 50% !important;
    flex-shrink: 0;
  }
  ```
- **Prohibited:** Never rely on asymmetric padding (`p-2.5` or `py-3 px-2`) alone with `rounded-circle`, as icon aspect ratios will compress the container into an oval / egg shape.
- **Implementation:**
  ```html
  <div class="rounded-circle bg-success-subtle text-success d-inline-flex align-items-center justify-content-center mb-2.5 success-icon-circle">
    <i class="bi bi-check-lg fs-2"></i>
  </div>
  ```

### B. Audit Verification Messaging
- **Percentage Transparency:** All audit completion feedback must explicitly state the achieved audit percentage in the subtitle text:
  ```html
  <h6 class="fw-bold text-dark mb-1">Audit Completed Successfully</h6>
  <div class="text-secondary small">Item audit verified with <span class="fw-bold text-success" id="reAuditPercentageText">100%</span> quality score.</div>
  ```

---

## 6. Workspace Vertical Rhythm & Sub-header Toolbar Standards

To guarantee realistic, high-density, professional enterprise software proportions and prevent bloated, floaty spacing:

### A. Global Topbar
- **Height:** Strictly **`54px`** (`height: 54px !important; min-height: 54px !important; max-height: 54px !important;`).
- **Alignment:** Flush sticky header, `border-bottom: 1px solid #e5e7eb`, horizontal padding `0 1.25rem`.

### B. Intentional Vertical Gap Above Sub-Header Toolbar
- **Gap:** **`16px`** vertical breathing room (`container-fluid pt-3`) separating the sticky topbar from the sub-header toolbar.

### C. Sub-header Quick Filter Toolbar (`.top-nav-ribbon`)
- **Container Geometry:** Modern, cohesive card bar (`background: #ffffff; border: 1px solid #e5e7eb; border-radius: 6px; padding: 6px 12px; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02); margin-bottom: 16px !important;`).
- **Button Tokens (`.quick-filter-btn`):**
  - Height: strictly **`32px`** (`padding: 4px 10px; font-size: 0.8125rem; font-weight: 500; border-radius: 6px;`).
  - Inactive State: soft neutral background (`#f9fafb`), subtle border (`1px solid #e5e7eb`), dark text (`#4b5563`).
  - Count Badge: compact pill (`font-size: 0.6875rem; padding: 2px 6px; background: #e5e7eb; color: #4b5563; border-radius: 10rem;`).
  - Active State (`All 683`): solid primary blue (`background: #0d6efd; color: #ffffff; border-color: #0d6efd; font-weight: 600; shadow-sm`), with translucent badge (`background: rgba(0, 0, 0, 0.22); color: #ffffff;`).

### D. Workspace Cards & Header Synchronization
- **Intentional Gap Below Toolbar:** **`16px`** (`mb-3` / `16px`) between the toolbar and the workspace cards.
- **Synchronized Card Header Heights:** Both the left sidebar search header and the right feed header are strictly aligned at **`42px`** height (`px-3 py-2 border-bottom`).
- **Column Gap:** **`g-3`** (16px gap between sidebar and questions feed) for clean, proportional horizontal spacing.
- **Clean Filter Tabs:** Status filters (`Todo` and `Commented`) sit directly on the left of the feed card header without redundant visual labels like `"Review Tasks:"`, preserving horizontal balance with search and action buttons.





---

### E. Sidebar Collapse & Mini-Rail Architecture (`.curriculum-sidebar-col.mini-rail-mode`)
- **Collapse Toggle Button (`#sidebarCollapseBtn`):** Located in the top header of the curriculum sidebar card (`#sidebarFullCard`) adjacent to the search input (`.sidebar-toggle-btn`). Clicking smoothly collapses the full sidebar card into the compact 56px mini-rail card (`#sidebarMiniCard`).
- **Mini-Rail Mode Geometry:**
  - `.curriculum-sidebar-col.mini-rail-mode`: Fixed width `56px !important`, `flex: 0 0 56px !important`, `max-width: 56px !important`, padding `0 !important`.
  - `.questions-feed-col.mini-rail-mode`: Expands automatically to `calc(100% - 56px) !important` with `8px` left padding, maximizing reading and item review workspace.
  - Smooth animation: `transition: width 0.2s cubic-bezier(0.4, 0, 0.2, 1)`.
- **Mini-Rail Navigation & Chapter Quick-Switching (`#sidebarMiniRailItems`):**
  - **Expand Toggle Button (`#sidebarMiniToggleBtn`):** Centered at the top (`bi-layout-sidebar-inset`) to restore full sidebar mode with 1 click.
  - **Mini Mode View Switchers:** Compact icon buttons (`miniTabLessons`, `miniTabExam`, `miniTabOutcomes`) aligned with full sidebar tabs.
  - **Numbered Chapter Indicators (`.sidebar-mini-num-btn`):** High-contrast circular/rounded buttons (`34px × 34px`) with tooltips indicating full chapter titles on hover, allowing creators to rapidly switch context without expanding the full tree.

---

## 7. Question Feed Item Row Architecture (Option 2: Symmetrical Matching Pill Architecture)

> [!IMPORTANT]
> **Core Principle:** Uniform geometry, maximum clarity, and calm horizontal rhythm. Stems and workflow actions occupy Line 1, while Line 2 hosts a balanced, symmetrical pill stream (`rounded-pill` across all badges), an unobtrusive cognitive level hover micro-stepper, and strict 12px pure whitespace spacing.

### A. 2-Line Visual Layout Hierarchy

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [☐ 58]  ◉ Creating a Bus Topology                                            ● Published  💬 2 ⋮       │  ← LINE 1: Stem & Actions
│         1.1   ( Reading Module )   ( EO 4.1 … )   ( LO 1.3 … )   +1   ( Intermediate )   ( L-3 )   ( 🛡️ Audit: 100% ) │  ← LINE 2: Symmetrical Pills
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### 1. Line 1: Identity, Question Stem & Workflow Actions (Calm Right Rail)
- **Left Gutter:**
  - Checkbox (`item-checkbox`) + Sequence Index Number (e.g. `1.`).
  - Item GUID monospace token (`ID: 04Eca`) with one-click copy capability.
  - Separated from the center content by a subtle vertical border (`pe-3 border-end`).
- **Center Content Stem:**
  - Content-type glyph (`bi-file-earmark-text`, `bi-ui-radios`, `bi-flask`, `bi-question-circle`).
  - Question title / prompt (`fs-6 fw-medium text-dark mb-0 lh-base question-stem-text text-truncate`) commanding clear visual authority.
- **Right Workflow Actions Rail (Open & Uncluttered):**
  - **Comment Signifier:** Rendered only when active reviewer comments exist (`💬 1`, `💬 2`, `💬 3`). Clicking opens `#itemCommentsModal`.
  - **Status Badge:** Muted status indicators (`Published`, `Designer`, `Ready to publish`).
  - **3-Dot Action Menu:** Full contextual actions menu (`⋮`).

#### 2. Line 2: Symmetrical Matching Pill Architecture & Strict Canonical Sequence
- **Strict Canonical Sequence:**
  `1.1, Lab, EO, LO, Beginner, L-1, Audit%`
- **Symmetrical Geometry (Option 2 Standard):**
  Every metadata element on Line 2 follows the **`rounded-pill`** shape language (`border-radius: 9999px !important`), eliminating visual discord between sharp rectangles and rounded capsules:
  1. **Curriculum Section (`1.1`):** Structural placement within the course outline with tooltip (`Curriculum Section: 1.1`).
  2. **Activity Pill (`.activity-chip`):** Assigned delivery format (`Lab`, `Quiz`, `Reading Module`, `Post Assessment`); expands smoothly on hover with progressive cancel affordance (`✕`, zero resting blank space). Omitted if unassigned.
  3. **Exam Objective Pill (`.objective-chip-eo`):** Standardized certification objective mapping with soft cool sky tint (`#e0f2fe` bg, `#0284c7` border, `#0369a1` text). Placed **before** LO.
  4. **Learning Objective Pill (`.objective-chip-lo`):** Course instructional objective mapping with soft warm amber tint (`#fef9c3` bg, `#facc15` border, `#a16207` text).
  5. **Objective Overflow Badge (`.objective-overflow-badge`):** Micro pill (`+1`, `+2`) with tooltip disclosing hidden objective titles.
  6. **Difficulty Level Pill (`.difficulty-chip`):** Unified `rounded-pill` geometry with calm semantic tinting:
     - *Beginner:* Soft fresh sage tint (`#f0fdf4` bg, `#bbf7d0` border, `#166534` text).
     - *Intermediate:* Soft slate tint (`#f8fafc` bg, `#e2e8f0` border, `#334155` text).
     - *Advanced:* Soft violet tint (`#faf5ff` bg, `#e9d5ff` border, `#6b21a8` text).
  7. **Cognitive Level Pill (`.level-hover-display`):** Unified `rounded-pill` geometry (`border-radius: 9999px !important`, `#f1f5f9` bg, `#cbd5e1` border, `#334155` text) with hover micro-bar:
     - **At Rest:** Clean pill showing level value (e.g., `L-1`, `L-3`) with **zero carets `▾`** and **no clunky dropdown button styling**.
     - **On Hover:** A sleek floating horizontal segmented bar appears immediately above/adjacent: `[ 1 | 2 | 3 | 4 | 5 | ✕ ]` with the active level highlighted in primary blue.
     - **1-Click Switching:** Direct one-click selection with instant visual feedback and zero menu occlusion. Clicking `✕` clears the level.
  8. **Audit Quality Score (`.item-audit-badge-pill`):** Unified `rounded-pill` geometry with emerald shield icon (`🛡️ Audit: 100%`); strictly omitted on un-audited items.

- **Zero Dots & Pure Whitespace Spacing:**
  - Middle dots (`&bull;`) and pipe dividers (`|`) are **100% eliminated** from the metadata stream.
  - Consistent **12px whitespace spacing (`gap: 12px !important`)** maintains a clean, breathable, industry-grade layout.
- **Tooltips:** Every metadata token includes an informative Bootstrap 5 tooltip.




### B. Bulk Selection Toolbar Architecture (`#feedBulkActionsContainer`)
- **Location:** Anchored on the right side of the fixed 38px feed header bar (`.feed-header-bar`), directly across from the master select-all checkbox (`#masterSelectAllCheck`).
- **Dynamic Surfacing:**
  - Hidden by default (`d-none`).
  - Surfaces immediately whenever **$\ge 1$ item checkbox** (`.item-checkbox`) is checked, displaying the active count: `[ N Selected ]`.
  - Master checkbox reflects tri-state logic: checked (all selected), indeterminate (partial selection), unchecked (none).
- **Available Bulk Actions:**
  1. **View (`#btnBulkView`):** Opens modal previewing selected question stems and GUIDs.
  2. **Assign (`#btnBulkAssign`):** Assigns all selected questions to an activity or assessment format.
  3. **Export (`#btnBulkExport`):** Exports selected items in standard formats (QTI 2.1, CSV, JSON, XML).
  4. **Audit (`#btnBulkAudit`):** Batch quality check verification for selected questions.
  5. **Tech Check (`#btnBulkTechCheck`):** Executes python snippets in runtime sandbox for selected questions.
  6. **Delete (`#btnBulkDelete`):** Guarded permanent removal confirmation with preview list.
  7. **Deselect (`#actionDeselectQuick`):** One-click clear selection affordance.

## 8. Course Book Reading Lesson Preview Architecture (In-Region Workspace Panel)

> [!IMPORTANT]
> **Core Principle:** Clean, textbook-grade editorial reading experience directly in the **right-side workspace region** (`#questionsFeedCol`), replacing the questions feed when active.
> **The 3-Tier uCertify Content Hierarchy:**
> - **Level 1 (Lesson):** The primary curriculum module (e.g. **`Introduction`**). Displays strictly as a single prominent title with **zero text below it**.
> - **Level 2 (Section):** The editorial sub-topic section (e.g. `Physical Media`). Contains reading text, bullet lists, callouts, and hosts the **L3 Activity Tracking Ribbon**.
> - **Level 3 (Embedded Activities & Questions):** Interactive items that live directly under the Level 2 section (Quizzes, Hands-on Labs, Knowledge Checks, Flashcards, Glossary terms).
> **Level 2 Activity Tracker Ribbon (`#level2ContextRibbon`):**
> - **Section GUID & Level Badge:** Monospace token (`ID: 08SnQ`) + `[ Level 2 ]` blue badge.
> - **Real-time Activity Tracking Strip:** Micro-chips tracking all child Level 3 items:
>   - `Q: 0` (Quiz), `E: 0` (Exercise), `H: 4` (Hands-on Labs), `G: 0` (Glossary), `F: 0` (Flashcard), `K: 13` (Knowledge Check), `T: 0` (Test Prep), `TBD: 0` (Draft).
>   - **Click-to-Scroll Micro-Interaction:** Clicking an active counter chip (e.g. **`K: 13`** or **`H: 4`**) smoothly scrolls down to its embedded card group below the reading text and highlights it with a momentary focus ring (`.highlight-target`).
> - **Right Actions:** `[ + Add Content ]`, `[ 💬 1 ]`, `[ 🔊 ]`, `[ ✎ Edit ]`, and `[ ⋮ ]` (strictly Quick Preview).
> **Level 3 Embedded Activity Anatomy (`#level3ActivitiesContainer`):**
> - Positioned underneath the Level 2 reading paper.
> - Each item features its own discrete header bar: Item GUID (`ID: 09IM6`), `[ Level: 3 ]` badge, activity type tag, and authoring actions (`SAVE`, `RESET`, `HISTORY`, `HELP`, `⋮`).
> **Add New Content Offcanvas Drawer (Option B: Modern 2-Column Action Grid):**
> - Slides out smoothly from the right (`offcanvas-end`, width `520px !important`, elevation shadow `-8px 0 32px rgba(0,0,0,0.12)`).
> - **Side Padding & Rhythm:** Generous side padding (`px-4 py-3` in header and search tray, `p-4` with `gap-3.5` in body, `gap: 12px` in grid).
> - **Dynamic Incrementing:** Adding a Question increments `K`, adding a Lab increments `H`, adding a Flashcard increments `F`, updating the Level 2 tracker chip live.
> **Minimal GUID Copy:** Monospace GUID token is directly clickable with a helpful tooltip and toast confirmation, with no redundant copy icon.
> **Design Compliance:** Strictly adheres to standard design tokens (`btn-light border text-secondary`, `btn-primary`) with **zero custom button colors / no purple overrides**.

### A. Access & In-Region Toggle Engine
1. **Primary Navigation Entry ("Book" Dropdown):**
   - In the sub-header quick filter toolbar (`.top-nav-ribbon`), the **"Book"** dropdown contains exclusively:
     `<a class="dropdown-item py-1.5 px-3 d-flex align-items-center text-dark fw-medium" href="#" id="previewBookLessonDropdownBtn"><i class="bi bi-pencil-square text-primary me-2"></i>Edit & Preview</a>`
   - Clicking **Edit & Preview** smoothly hides `#questionsFeedCard` and reveals `#lessonReadingPreviewContainer` in the right-side workspace column, displaying the Level 1 lesson and Level 2 section reading preview.
2. **Item Row Direct Entry (Feed Rows with `data-activity="book"`):**
   - Clicking "Open" (`data-action="open"`) from the 3-dot kebab menu of any reading module automatically switches the right region to display that lesson's preview.
3. **Seamless Return to Questions Feed:**
   - Creators can return to the item bank at any time via:
     - The **"Close"** (`✕`) button on the right of the tabs bar or the footer **"Back to Questions"** button.
     - Clicking any quick filter button in the top toolbar (`All`, `Unassigned`, `Cards`, `Quiz`, etc.).

---

### B. Visual Layout & In-Region Anatomy

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [ 👁 Preview ]   [ 📊 Analysis  New ]   [ 📺 Slides ]   [ 🎧 Audiobook ]   [ 🖼 Images ]          [ ✕ ] │  ← TABS AT TOP
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                        │
│ ┌────────────────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ ID: 08skF 📄  [ Level 1 - Lesson ]                         [ 💬 1 ] [ 🔊 ] [ ✎ Edit ] [+ Content] [⋮]│ │  ← LEVEL 1 CONTEXT RIBBON
│ │ Introduction                                                                                       │ │  ← LEVEL 1 LESSON TITLE (NO TEXT BELOW)
│ └────────────────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                                        │
│ ┌────────────────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ ID: 08SnQ 📄  [ Level 2 - Section ]  Q:0 E:0 H:4 G:0 F:0 K:13 T:0 TBD:0 [ 💬 1 ] [ 🔊 ] [ ✎ Edit ] [+ Content] [⋮]│ │  ← LEVEL 2 TRACKER RIBBON
│ ├────────────────────────────────────────────────────────────────────────────────────────────────────┤ │
│ │ Physical Media                                                                                     │ │  ← L2 SECTION TITLE
│ │                                                                                                    │ │
│ │ Most of us rely on wireless networking methods that work using technologies such as Wi-Fi...       │ │  ← L2 READING TEXT
│ │ » Coaxial                                                                                          │ │
│ │ » Twisted-pair                                                                                     │ │
│ │ » Fiber optic                                                                                      │ │
│ │                                                                                              [ ↑ ] │ │  ← SCROLL TO RIBBON
│ ├────────────────────────────────────────────────────────────────────────────────────────────────────┤ │
│ │  Embedded Level 3 Activities in this Section (17 Tracked)                                          │ │  ← L3 EMBEDDED CONTAINER
│ │                                                                                                    │ │
│ │  ID: 09HN1 📄 [ Level: 3 ] [▲ Lab 1 of 4 ▼]        [ SAVE ][ RESET ][ HISTORY ][ HELP ][←] [⋮]     │ │  ← L3 LAB CARD 1
│ │  Network Cable Termination & Patch Panel Wiring Lab                [ Launch Simulation ]           │ │
│ │                                                                                                    │ │
│ │  ID: 09HN2 📄 [ Level: 3 ] [▲ Lab 2 of 4 ▼]        [ SAVE ][ RESET ][ HISTORY ][ HELP ][←] [⋮]     │ │  ← L3 LAB CARD 2
│ │  Switch Port Speed & Duplex Configuration Lab                      [ Launch Simulation ]           │ │
│ │                                                                                                    │ │
│ │  ID: 09HN3 📄 [ Level: 3 ] [▲ Lab 3 of 4 ▼]        [ SAVE ][ RESET ][ HISTORY ][ HELP ][←] [⋮]     │ │  ← L3 LAB CARD 3
│ │  Fiber Optic Splicing & Optical Power Loss Test                    [ Launch Simulation ]           │ │
│ │                                                                                                    │ │
│ │  ID: 09HN4 📄 [ Level: 3 ] [▲ Lab 4 of 4 ▼]        [ SAVE ][ RESET ][ HISTORY ][ HELP ][←] [⋮]     │ │  ← L3 LAB CARD 4
│ │  Twisted-Pair RJ-45 Continuity & Wiremap Verification              [ Launch Simulation ]           │ │
│ │                                                                                                    │ │
│ │  ID: 09IM6 📄 [ Level: 3 ] [▲ KC 1 of 3 ▼]         [ SAVE ][ RESET ][ HISTORY ][ HELP ][←] [⋮]     │ │  ← L3 KC CARD 1
│ │  Which cabling medium provides the highest data transmission bandwidth...?                         │ │
│ └────────────────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                                        │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│  ✓ Reading module synced with outline curriculum.                                [ Back to Questions ] │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### C. Architectural Components & Strict Design System Tokens

| Component | Target Element | Class / Token Specifications | Behavioral Interaction |
| :--- | :--- | :--- | :--- |
| **In-Region Panel** | `#lessonReadingPreviewContainer` | `.card .shadow-sm .border .rounded-2 .bg-white` | Rendered inside `#questionsFeedCol`, toggled with `d-none`. |
| **Top Sub-Tabs** | `#lessonReaderTabs` | `.nav .reader-tabs .gap-1` | Border-bottom tab strip with active bottom indicator line. |
| **Close Action** | `#closeLessonPreviewBtn` | `.btn .btn-sm .btn-link .text-secondary .p-1` | Re-displays `#questionsFeedCard` and restores item list. |
| **Level 1 Lesson Card** | `#level1LessonCard` | `.card .border .rounded-3 .shadow-xs .bg-white`, `.l1-context-ribbon`, `.l1-title-body` | Level 1 Lesson Root with ID `08skF`, `[ Level 1 - Lesson ]` badge (`gap: 6px`), unified 30px actions suite, and title `Introduction` aligned with ribbon content. Zero body text below. |
| **Level 2 Section Card** | `#level2SectionCard` | `.card .border .rounded-3 .shadow-xs .bg-white` | Nested under Level 1. Hosts Section GUID `08SnQ`, matching solid `[ Level 2 - Section ]` badge, tracker strip, and reading paper. |
| **Level 2 Context Ribbon** | `#level2ContextRibbon` | `.l2-context-ribbon` (`#eceafd` lavender background, border-bottom `#d9d5fc`, `10px 18px` padding) | Hosts L2 identity, Activity Tracker chips (`.l3-tracker-chips-wrapper`), and action group matching Level 1 (`[ 💬 1 ]`, `[ 🔊 ]`, `[ ✎ Edit ]`, `[ + Add Content ]`, `[ ⋮ ]`). |
| **L3 Tracker Chips** | `.l3-tracker-chip` | `.l3-tracker-chip .active-has-items` (warm beige/amber badges) | Micro-counters (`Q: 0`, `E: 0`, `H: 4`, `G: 0`, `F: 0`, `K: 13`, `T: 0`, `TBD: 0`). Clicking `H: 4` smoothly cycles 1-by-1 through all 4 labs. |
| **Lab Stepper & Engine** | `.l3-lab-stepper-pill`, `scrollToLabItem(i)` | `.l3-lab-stepper-btn` (`.l3-btn-prev-lab`, `.l3-btn-next-lab`) | Dedicated sequential stepping controls (`Lab X of 4`). Clicking Prev/Next or `H: 4` smoothly scrolls and pulses target card. |
| **4 Hands-on Lab Cards** | `#l3ItemHandsOn1` to `#l3ItemHandsOn4` | `.l3-activity-card` with `.highlight-target` | Distinct simulation labs: Wiring, Switch Port Duplex, Fiber Splicing, and Cable Continuity. |
| **L3 Dark Action Bar** | `.l3-dark-action-bar` | `.l3-dark-action-bar`, `.l3-dark-bar-btn` (`#212529` dark pill) | Unified authoring toolbar: `[ SAVE ] [ RESET DATA ] [ ANALYZE HISTORY ] [ HELP ] [ GO BACK ]`. |
| **Scroll to Ribbon** | `#l2ScrollTopBtn` | `.l2-scroll-top-btn` (`#212529` circle with up-arrow) | 1-click smooth jump back up to the Level 2 activity tracker ribbon. |
| **Target Pulse** | `.highlight-target` | `@keyframes highlightPulseAnimation` (`0 0 0 10px rgba(13, 110, 253, 0)`) | 2.0s focus pulse ring when scrolled via tracker chip or stepper. |
| **Option B Drawer** | `#addContentSidebar` | `.offcanvas .offcanvas-end .border-start .add-content-offcanvas` | 520px wide, generous `px-4 py-3` side padding, 2-column grid (`gap: 12px`), auto-wrapping text. |

---

## 9. Instructional Slide Deck Studio (Tab 3: Slides)

### A. Unified Authoring & Configuration Architecture
1. **Primary Workspace (Left Column &mdash; 8 cols / ~68% width):**
   - **Segmented Subtab Switcher:** Three focused modes: `[ 📄 Script ]`, `[ ✨ Slide Images (5) ]`, and `[ ▶️ Deck Preview ]` with live ready indicator.
   - **Stale Settings Warning Banner:** Inline alert (`.slide-stale-banner`) automatically alerting the author when themes, transitions, or script content have changed and need recompilation.
   - **View 1 &mdash; Script Engine:**
     - **Top Editor Area (`#script-editor-section`, Empty by Default):** Always visible at the top of the workspace, guiding the user to either click `[ 🪄 Generate Script ]` below or paste a script directly (`Generate a script below or paste script here`). Dual Editor Switcher: `[ Script ]` (dark monospace editor `#json-textarea` with placeholder and live validation) vs `[ Structured ]` (interactive cards with title, bullets, narration).
     - **Bottom Scope & Generation Toolbar (`.slide-scope-filter-card`):** Lesson Scope / Topics Filter with dynamic removable chips (`[ Physical Media × ]`, `[ Cable Properties × ]`, `[ Wiring Standards × ]`), `+ Add topic` selector, `[ 🪄 Generate Script ]` action button (populates the script from `DEFAULT_CURRICULUM_SLIDES` for selected topics), and inline toggles (`Generate AI Visual Prompts`, `Enable Accessibility (WCAG AA)`).
   - **View 2 &mdash; AI Slide Image Generator:**
     - Header banner with `[ 🪄 Generate All Images ]` action.
     - Per-slide prompt cards with detailed text prompts, `[ Generate Image ]` button (with loading spinner & success check), and embedded responsive SVG diagrams (Coax/UTP/Fiber cross-section, signal waveform attenuation, T568B pinout, MDF/IDF floorplan, Demarc boundary).
   - **View 3 &mdash; Deck Preview & Presentation Stage:**
     - **Full-Width Presentation Canvas (`.slide-stage-canvas-169`):** Maximizes stage area without a side column so content cards and diagrams render without clipping.
     - **Horizontal Slide Filmstrip (`#thumbnails-list`):** Positioned directly below the active slide in a horizontal scrolling strip (`.slide-thumbnail-strip`, `overflow-x: auto`) of 16:9 miniature preview frames (`.ppt-filmstrip-item`, fixed `175px` width). Each frame displays the slide index badge, topic category label, live theme background, miniature title bar, bullet placeholder lines, and scaled responsive SVG diagram box. Active slide features a distinct 2px PowerPoint blue outline ring (`border: 2px solid #0d6efd`) and soft glow.
     - **Executive Presentation Content Frames:** Within the active 16:9 canvas, raw bullet lists are upgraded to structured glassmorphic presentation cards (`.slide-stage-point-card`) with subtle borders, hover elevation, and PowerPoint bullet symbol badges (`.slide-stage-point-symbol`: `● Disc`, `■ Square`, `➢ Arrow`, `✔ Checkmark`, `1. Numbered`).
     - **Canvas Diagram Stage (`.slide-canvas-diagram-frame`):** Frosted glass container housing responsive SVG technical diagrams with clean elevation and balanced spacing.
     - **Slide Footer & Metadata:** Includes slide counter (`SLIDE 1 OF 5`), `[ 🛡️ WCAG AA ]` accessibility audit badge, scope topic badge, and aspect ratio tag (`1920 × 1080 (16:9)`).
     - **Active Slide Action Bar (Directly Below Active Slide):** Split toolbar grouping active-slide stage controls on the left (`[ 🔊 Play Audio ]` in `bg-primary-subtle text-primary`, toggling to solid `btn-primary` `Pause Audio` while speaking, plus segmented `[ ↻ Refresh | ⛶ Full Screen ]` group) and deck export/publish actions on the right (`[ ↓ Download PPT ]` secondary, `[ 🔖 Add in Resources ]` primary CTA).

2. **Configuration Rail (Right Column &mdash; 4 cols / ~32% width):**
   - **Collapsible / Minimizable Rail Architecture:** 
     - Dedicated icon-only button (`#btn-minimize-config-rail`) in the panel header collapses the entire right rail, expanding the primary authoring workspace to 100% full width (`col-lg-12`).
     - Persistent `[ ⚙️ Configuration ]` restore button (`#btn-expand-config-rail`) automatically docks into the left workspace toolbar when minimized, allowing 1-click restoration of the side panel at any time.
     - Individual sub-sections (Themes, Transitions, Bullets) feature accordion collapsible headers with animated chevrons (`.transition-transform`, `.rotate-collapsed`) for vertical space minimization.
   - **1. PowerPoint Presentation Themes (Design Gallery):** 4 authentic 16:9 thumbnail cards (`.ppt-theme-card`) with title bars and body lines: `Office Blue`, `Office Red`, `Facet Green`, `Lavender Flow`.
   - **2. Slides Transition (Visual Gallery):** 6 square visual tiles (`.ppt-visual-option` / `.ppt-visual-box`) with coral-red SVG icons and labels underneath (`None`, `Fade`, `Slide`, `Concave`, `Convex`, `Zoom`), highlighted by a blue selection ring on `.active`.
   - **3. Animation & List Selections:**
     - **Visual Animation & List Grid:** 17 square visual tiles (`.ppt-visual-option`) with coral-red motion SVGs (`None`, `Fade Up`, `Fade Out`, `Fade Down`, `Fade Left`, `Fade Right`, `Semi Fade Out`, `Shrink`, `Fade In Then Out`, `Grow`) and miniature list previews (`Strike`, `Highlight Red`, `Highlight Green`, `Highlight Blue`, `Highlight Current Red`, `Highlight Current Green`, `Highlight Current Blue`).
   - **Primary Action CTA:** `[ Generate Slides ]` / `[ Regenerate Slides ]` compilation engine compiling script, theme, transitions, and WCAG AA tags with real-time spinner feedback.

3. **Auxiliary Overlays & Action Bar:**
   - **WCAG AA Accessibility Modal (`#modal-accessibility`):** Contrast ratio (11.8:1), alt-text review, and ARIA live region status.
   - **Fullscreen Presentation Overlay (`#modal-fullscreen`):** Clean distraction-free 16:9 presentation mode with ESC key navigation.
   - **Persistent Dark Floating Toolbar (`.slide-floating-dark-footer`):** Universal authoring actions: `[ 💾 SAVE ] | [ 🔄 RESET DATA ] | [ ❓ HELP ] | [ ↩ GO BACK ]`.

### B. Architectural Components & Tokens
| Component | Target Element | Class / Token Specifications | Behavioral Interaction |
| :--- | :--- | :--- | :--- |
| **Studio Container** | `#reader-slides-pane` | `.slide-studio-card`, `.shadow-xs` | Container hosting the 2-column split authoring studio. |
| **Segmented Switcher** | `.slide-segmented-nav` | `.slide-segmented-btn`, `.slide-segmented-btn.active` | Switcher between Script, Images, and Deck Preview. |
| **Scope Filter Chips** | `#topics-chip-container` | `.slide-scope-chip`, `.chip-remove-btn` | Dynamic curriculum filter tags feeding script generator. |
| **Dark JSON Editor** | `#json-textarea` | `.slide-json-dark-editor` | Monospace editor for slide JSON with live validation & formatting. |
| **Structured Editor** | `#structured-cards-container`| `.slide-structured-card` | Editable form cards for title, bullets, and TTS narration. |
| **AI Image Prompts** | `#image-prompts-list` | `.slide-ai-image-card`, `.slide-svg-preview-box` | Prompt cards with simulated generator and SVG diagram previews. |
| **Slide Filmstrip** | `#thumbnails-list` | `.ppt-filmstrip-item`, `.ppt-filmstrip-frame` | 16:9 thumbnail preview frames with theme background, title bar, and SVG diagram. |
| **Presentation Stage** | `#slide-stage-canvas` | `.slide-stage-canvas-169`, `.theme-*`, `.trans-*` | 16:9 canvas rendering theme, transitions, content cards, and SVGs. |
| **Slide Content Cards** | `#canvas-bullet-list` | `.slide-stage-point-card`, `.slide-stage-point-symbol` | Frosted presentation cards with PowerPoint bullet symbols and typography. |
| **Audio Scrubber Bar** | `.slide-audio-dark-bar` | `.slide-audio-dark-bar`, `.slide-audio-play-round-btn` | Real Web Speech TTS player with speed adjustment & live captions. |
| **Configuration Rail** | `.ppt-theme-card`, `.ppt-visual-option` | PowerPoint 16:9 theme cards & visual square transition/list-animation tiles with active blue ring | Real-time theme, transition, animation, and bullet switching. |
| **Generate Deck CTA** | `#btn-main-generate` | `.btn-primary`, `.spinner-border` | Compiles script, themes, and transitions into live stage preview. |
| **Floating Dark Footer**| `.slide-floating-dark-footer` | `.slide-floating-dark-footer`, `.slide-dark-footer-btn` | Universal authoring actions: SAVE, RESET, HELP, GO BACK. |


---

## 10. Audiobook Studio (Tab 4: Audiobook)

### A. Segmented Pipeline Architecture
1. **Segmented Sub-tabs & On-Request Tokens/Cost Modal:**
   - Two focused sub-tabs inside `#reader-audio-pane`: `[ 🎙️ Narration & Audio ]` (`#ab-subtab-narration`) and `[ 📋 Audit Score ]` (`#ab-subtab-audit` with live score badge `#ab-audit-badge`).
   - Clickable `#ab-session-usage-pill` (`Session: X tokens | $Y.YY`) opens `#abUsageModal` on request with the 3-column **Tokens and Cost** table (`Last run` | `This lesson` | `Whole course` for `Tokens in`, `Tokens out`, `Cached tokens`, `Total cost`) without cluttering the main canvas.
2. **Sub-tab 1 &mdash; Narration & Audio (`#ab-view-narration`):**
   - **Step 1 &mdash; Create Narration:** Configure `Narration Style`, `Listener Level`, `Voice` + free 3-second **`Preview`** (`#btn-ab-preview-voice`), and click **`Generate for This Lesson`** or **`Generate All Lessons (12)`** to produce the editable/copyable narration script (`#ab-narration-result`).
   - **Step 2 &mdash; Generate Audio & 5-Step Pipeline (`#btn-ab-gen-audio` & `#ab-pipeline-stepper`):** Clicking **`Generate Audio`** reveals the 5-step progress tracker (`Read` → `Script` → `Record` → `Check` → `Save`) and automatically checks off each step sequentially (`20% → 40% → 60% → 80% → 100%`). If any step encounters an error (e.g., empty/short script), `failAbPipeline()` halts at that step in red (`bg-danger`) while keeping completed steps green, and `#ab-pipeline-error-box` displays the reason plus **`Retry from [Step]`** (`#btn-ab-retry-step`).
   - **Step 3 &mdash; Light-Themed Generated Audio Player (`#ab-saved-banner`):** Unlocks after `Save` completes with `READY` badge, **Live Transcript** spotlight box & toggle (`#ab-live-transcript-toggle`), scrubber bar, `↺ 30` / `▶` / `30 ↻` transport controls, 6-option **Speed** segmented group (`0.5x`, `0.75x`, `1x`, `1.25x`, `1.5x`, `2x`), **Volume** slider (`#abVolumeSlider`), **Language** selector (`#abLanguageSelect`), **`WAV`** / **`MP3`** / **`Transcript`** / **`Save Offline`** actions, full transcript strip (`#ab-full-transcript-box`), and **`Audit Score`** shortcut.
3. **Sub-tab 2 &mdash; Audit Score (`#ab-view-audit`):**
   - Locked (`#ab-audit-locked`) until audio is generated.
   - **Centered Circular Progress Hero (`.ab-score-ring-box`):** Center-aligned `108px` SVG circular progress ring (`68 / 100 — Fair` initially in amber, updating to `91 / 100 — Broadcast Ready` in green), centered verdict & 1-sentence diagnosis, and centered **`Run again`** (`#btn-ab-rerun-audit`).
   - **Score-First 7-Criteria List (`#ab-audit-criteria-list`):** Clean expandable rows without redundant progress bars—each row leads with a bold semantic score badge (`45`, `70`, `85`, `90`) on the left followed by the criterion name; flagged criteria (`<75`) expand automatically.
   - **Unified Findings & What to Improve Card (`#ab-findings-list`):** Combines `HIGH` / `MEDIUM` findings with their direct 1-line fixes and **`Apply Improvements & Regenerate`** (`#btn-ab-apply-fixes`).
4. **Universal Token & Cost Confirmation Modal (`#abCostConfirmModal`):**
   - Every Generate action (`Generate for This Lesson`, `Generate All Lessons`, `Generate Audio`, `Re-run Audit`, `Apply Improvements & Regenerate`) opens `#abCostConfirmModal` displaying scope, estimated tokens, estimated cost, and current session spend before execution.


---

## 11. AI Content Accessibility Manager (Tab 5: Images)

### A. Option A &mdash; Spacious Asset Review Cards (`#reader-images-pane`)
1. **Header & Filter Triage Bar:**
   - Top bar with title (`AI Content Accessibility Manager`), **`Refresh`** (`#btn-img-refresh`), and **`Help`** (`#btn-img-help`).
   - Filter pills (`All`, `Missing Alt`, `Missing Long Desc`, `Compliant`), **`Select All`** (`#img-select-all`), and contextual **`Save Selected`** (`#btn-img-bulk-save`) when checkboxes are selected.
2. **2-Column Asset Review Cards (`#img-assets-list`):**
   - **Left Column (`col-md-4 col-lg-3`):** Selection checkbox (`#1`..`#6`), status badge (`NORMAL`), large clickable preview box (opens `#imgPreviewModal` lightbox), `GUID` badge (`08CGT`, `08RJN`), and property path (`question`).
   - **Right Column (`col-md-8 col-lg-9`):** Comfortable **`Alternative Text`** and **`Long Description`** textareas (`.bg-light.border-0.p-3`), compliance status pill, direct **`Save`** button (`btn-primary`), and **`More ▾`** dropdown containing **`Open`**, **`Convert LaTeX`**, and **`Convert Uc:Syntax`** (with no `Generate Alt` action).
