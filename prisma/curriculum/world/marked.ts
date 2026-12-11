/**
 * The Atlas, with authoring already resolved.
 *
 * `atlas.ts` is pure data and knows nothing about courses. This module is the
 * only supported entry point for readers that need `authored` to be true — it
 * runs the authoring pass against the real course list once, at load, so a page
 * can never render "192 subjects, 0 authored" because of an import that skipped
 * the pass.
 */
import { COURSES } from "../index";
import { ATLAS, ATLAS_SUBJECTS, atlasCounts, findAtlasSubject, markAuthored } from "./atlas";

markAuthored(COURSES);

export { ATLAS, ATLAS_SUBJECTS, atlasCounts, findAtlasSubject, markAuthored };
