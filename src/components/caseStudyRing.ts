/**
 * The case studies that point at one another through "Next case study".
 *
 * The order is fixed and the "next" wraps, so every study in the ring points
 * at another one and none is a terminus.
 *
 * The transit atlas left this ring when it became the first piece of selected
 * work on the home page. It ends with its own way back there (see
 * TransitAtlasCaseStudy.tsx), and Catalog Intelligence now points at
 * Session-State, so no study lost the link that leads to it.
 *
 * Kept apart from CaseStudyFooter.tsx because a file that exports a component
 * and a plain function together defeats React Fast Refresh.
 */
export const CASE_STUDY_RING = ["autoharm", "catalogIntelligence", "sessionState"] as const;

export type CaseStudySlug = (typeof CASE_STUDY_RING)[number];

/** True for a study that takes part in the ring. */
export const isInCaseStudyRing = (slug: string): slug is CaseStudySlug =>
  (CASE_STUDY_RING as readonly string[]).includes(slug);
