import login from './login.json';
import session from './session.json';
import dataLabelling from './dataLabelling.json';
import annotation from './annotation.json';
import imageManipulation from './imageManipulation.json';
import qcWorkflow from './qcWorkflow.json';
import jsonOperations from './jsonOperations.json';
import shortcuts from './shortcuts.json';

// Type definition for selectors with string index signature
interface SelectorGroup {
  [key: string]: string | SelectorGroup;
}

// Login flow selectors
export const LoginSelectors = login.loginFlow;

// Session management selectors (URS-DV-GEN-002, 003, 004, 005, 006)
export const SessionSelectors = session.sessionManagement;
export const SessionDetailsSelectors = session.sessionDetails;
export const LabelTaxonomySelectors = session.labelTaxonomy;
export const StructuresSelectors = session.structures;

// Data labelling selectors (URS-DV-DL-007 to 013)
export const ImageGridSelectors = dataLabelling.imageGrid;
export const ImageStatusSelectors = dataLabelling.imageStatus;
export const FilterSelectors = dataLabelling.filters;
export const PaginationSelectors = dataLabelling.pagination;
export const SearchSelectors = dataLabelling.search;
export const ImagePreviewSelectors = dataLabelling.imagePreview;
export const TaggingSelectors = dataLabelling.tagging;

// Annotation selectors (URS-DV-DA-014, 015)
export const AnnotationWindowSelectors = annotation.annotationWindow;
export const AnnotationToolsSelectors = annotation.annotationTools;
export const AnnotationListSelectors = annotation.annotationList;
export const AnnotationVisibilitySelectors = annotation.annotationVisibility;

// Image manipulation selectors (URS-DV-GEN-016)
export const ImageControlsSelectors = imageManipulation.imageControls;
export const CommentsSelectors = imageManipulation.comments;

// QC workflow selectors (URS-DV-QC-017)
export const QCActionsSelectors = qcWorkflow.qcActions;
export const QCStatusSelectors = qcWorkflow.qcStatus;

// JSON operations selectors (URS-DV-GEN-018, 019)
export const UploadSelectors = jsonOperations.upload;
export const DownloadSelectors = jsonOperations.download;

// Shortcut selectors (URS-DV-GEN-020)
export const ShortcutNavigationSelectors = shortcuts.navigation;
export const ShortcutDisplaySelectors = shortcuts.display;

// Consolidated exports for each module
export const Selectors = {
  login: login.loginFlow,
  session: session,
  dataLabelling: dataLabelling,
  annotation: annotation,
  imageManipulation: imageManipulation,
  qcWorkflow: qcWorkflow,
  jsonOperations: jsonOperations,
  shortcuts: shortcuts
};
