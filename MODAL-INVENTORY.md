# Platform modal inventory

Shared presentation: `platform-modals.css`. Dynamic registration: `platform-modals.js`.

| Page | Modal | Implementation |
|---|---|---|
| index.html | coverUploadModal | Bootstrap |
| index.html | deleteConfirmModal | Bootstrap |
| index.html | helpModal | Bootstrap |
| index.html | publishItemsModal | Bootstrap |
| index-variation.html | coverUploadModal | Bootstrap |
| index-variation.html | deleteConfirmModal | Bootstrap |
| index-variation.html | helpModal | Bootstrap |
| index-variation.html | publishItemsModal | Bootstrap |
| item-bank.html | modal-accessibility | slide overlay |
| item-bank.html | abCostConfirmModal | slide overlay |
| item-bank.html | abUsageModal | slide overlay |
| item-bank.html | imgPreviewModal | slide overlay |
| item-bank.html | addItemModal | Bootstrap |
| item-bank.html | itemCommentsModal | Bootstrap |
| item-bank.html | helpModal | Bootstrap |
| item-bank.html | bulkViewModal | Bootstrap |
| item-bank.html | bulkExportModal | Bootstrap |
| item-bank.html | bulkAuditModal | Bootstrap |
| item-bank.html | bulkTechCheckModal | Bootstrap |
| item-bank.html | bulkDeleteConfirmModal | Bootstrap |
| item-bank.html | assignActivityModal | Bootstrap |
| item-bank.html | removeActivityConfirmModal | Bootstrap |
| item-bank.html | addExamObjectiveModal | Bootstrap |
| item-bank.html | addBelowModal | Bootstrap |
| item-bank.html | itemAuthoringModal | Bootstrap |
| item-bank.html | itemAiFixModal | Bootstrap |
| item-bank.html | itemLogModal | Bootstrap |
| item-bank.html | assignItemModal | Bootstrap |
| item-bank.html | itemReAuditModal | Bootstrap |
| item-bank.html | removeItemModal | Bootstrap |
| item-bank.html | itemWorkflowModal | Dynamic native dialog |
| item-bank.html | Add existing item | Dynamic native dialog |
| item-bank.html | topicRemovalDialog | Dynamic native dialog |

Fullscreen presentation and the supplied reading-component library are content surfaces, so retain their own presentation.

Widths: compact removal confirmations; existing form/editor/preview widths retained. All share typography, header/footer spacing, controls, and action colors.

Lesson analysis configuration: dynamic native dialog (`lesson-analysis.js`), using shared platform controls with a responsive allocation summary.

Analyzed items uses a shared native dialog shell (`analyzed-items.js`) for single/bulk creation progress and results, and created-item preview. All use the platform modal styles.

Analyzed-item creation now starts from the inline creation brief. Settings are editable before creation and remain visible afterwards; the generated format is opened separately. Bulk creation reports individual successes, failures, and cancelled items.
