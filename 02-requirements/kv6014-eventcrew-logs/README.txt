EVENTCREW - TEAM LOG TASKS AND BUILD RECORDS
Course: 2026SEM1_KV6014BHP01 - Computing Group Project
Challenge 5: Event Management
Team: Chan Tsz Keung, Tony (Project Manager) | Chan Sung Man (Developer) |
      Leung Wai Lam (Developer) | Wen Ka Long (Designer) | Fung Chun Yuet (Cyber Consultant)
Issued: 7 December 2026

-------------------------------------------------------------------------------
CONTENTS
-------------------------------------------------------------------------------
1. LogTask1.docx
   Log Task 1 (29 September 2026) - plan and research. Challenge selection, team
   structure, the project epic, nine user stories, the user story map, the
   feature plan with story splitting, the first wireframes and the ten-risk
   security assessment.

2. LogTask2.docx
   Log Tasks 1-2 (13 October 2026) - adds the scope response, competitor
   analysis, technical specification (entities, routes, workflow, releases),
   the design specification and the security specification with sources.

3. LogTask3.docx
   Log Tasks 1-3 (27 October 2026) - adds the quality assurance deliverable:
   the QA strategy justification, the feature testing plan, the UX/usability
   testing plan and the security testing plan, each with a start-to-finish
   worked example.

4. LogTask4.docx
   Log Tasks 1-4 (10 November 2026) - adds the semester-extension plan:
   extended agile epic, ten delivery user stories (US01-US10), extended user
   story mapping, chunked feature plan (shift capacity locking, rolling
   12-month reputation labels, evidence sandboxing and immutable audit logs),
   updated UX wireframes across all four workspaces and a ten-item security
   risk assessment (SR-01..SR-10).

5. Records_for_Eventcrew.docx   (document EC-REC-001, issued 7 December 2026)
   Records for Eventcrew - the Eventcrew v2 build and update record (build
   2026-11-30), which documents the actual engineering delivery following
   Log Task 4. It is a Word document with real tracked changes (w:ins / w:del
   revisions), not coloured text.

   Contents:
     - Document control, revision history and sign-off
     - 21 feedback items (FB-01..FB-21) from three design reviews, the gap left
       by Log Task 3, and labelled internal reviews
     - 30 recorded changes (CHG-01..CHG-30) with owner and verification
     - 26 tracked-change exhibits across the four team roles, each one showing
       the v1 text struck through in red and the v2 text underlined in blue,
       attributed to the team member and dated on the day of the change
     - Verification evidence for the 7 December 2026 run: 184 automated tests,
       0 failures (unit 33, integration 134, system 17)
     - Eight known gaps (G-01..G-08) and the deferred scope (in-site
       notification centre and incident/completion reporting workflow)
     - Appendix A: file inventory; Appendix B: exhibit index

6. FinalLog_Eventcrew_Project_Closeout.docx   (document EC-FL-001, issued 8 December 2026)
   Final Log - Eventcrew Project Close-out. Closes the project by detailing
   what each team position actually delivered across the whole project,
   evidenced directly by the git history of the delivered repository
   (github.com/RemMaster/2026SEM1_KV6014BHP01-Computing-Group-Project,
   main @ 68b4eba).

-------------------------------------------------------------------------------
HOW TO READ THE TRACKED CHANGES (Records_for_Eventcrew.docx)
-------------------------------------------------------------------------------
Open the file in Microsoft Word and choose Review > Tracking > All Markup.
Insertions appear underlined in blue, deletions struck through in red, and the
Review pane lists each revision by author and date. Accept or Reject works per
revision, so the release can be walked one change at a time. With markup set to
"No Markup" the document reads as the finished v2 text.

-------------------------------------------------------------------------------
BASELINE AND EVIDENCE
-------------------------------------------------------------------------------
The "before" side of every comparison is the tagged source snapshot of
Eventcrew v1 dated 27 October 2026, recovered and verified against its published
SHA-256 manifest (44 files; 43 hash exactly and the 44th differs only by the
trailing newline introduced by line-based extraction).

The Eventcrew v2 build is the folder Eventcrew_v2_2026-11-30_14-01-07. Its own
test report at test-results/report.md is the source of the executed counts quoted
in Records_for_Eventcrew.docx.

-------------------------------------------------------------------------------
NOTE ON SCOPE
-------------------------------------------------------------------------------
The Playwright suites (3 browser layout methods expanding to 38 sub-tests, and
22 acceptance journey steps) are part of the v2 build but were not executed in
the delivery environment; this is recorded openly as gap G-04 in section 10 of
Records_for_Eventcrew.docx.
