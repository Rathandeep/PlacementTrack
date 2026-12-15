# Implement four backend improvements for PlacementTrack MERN application (repository: rathandeep/placementtrack):
1. Whitelist allowed fields in createApplication and updateApplication (only allow company, role, location, package, status, deadline, notes).
2. Validate MongoDB ObjectIds before update and delete operations (ensure id matches expected format; reject non-ObjectId strings).
3. Improve centralized error handling across controllers and middleware (unified error formatter distinguishing ValidationError, CastError, DB errors, etc.).
4. Add proper 404 handler for unknown API routes (e.g., GET /api/applications/:id when id missing/invalid).

Preserve all existing CRUD functionality. Do NOT change MongoDB schema unnecessarily. Do NOT add unique company-role constraint. Do NOT add UUID validation (use ObjectIds). Do NOT modify any files until approved.

Plan: `6b21a3f3cefa7ecc4367eedd`
Repositories: rathandeep/placementtrack

## Tasks

- [ ] Whitelist fields in create and update controller
- [ ] Validate MongoDB ObjectIds in update and delete
- [ ] Improve centralized error handling
- [ ] Add 404 handler for unknown API routes

---

Written by code0 when the plan was approved. The plan itself lives outside this
repository — see `~/.code0/plans/` — because a plan can span repositories and is
not a source file. This note is the thread back to it.
