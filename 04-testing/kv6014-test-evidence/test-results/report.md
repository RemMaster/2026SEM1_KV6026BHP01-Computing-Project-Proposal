# Test Report

| Level | Modules | Executed | Passed | Failed | Errors | Skipped | Last run (UTC) |
|-------|---------|----------|--------|--------|--------|---------|----------------|
| unit | 3 | 33 | 33 | 0 | 0 | 0 | 2026-12-07T11:43:02Z |
| integration | 6 | 134 | 134 | 0 | 0 | 0 | 2026-12-07T11:39:49Z |
| system | 3 | 17 | 17 | 0 | 0 | 0 | 2026-12-07T11:39:57Z |
| system-browser | 1 | — | — | — | — | — | never |
| acceptance | 1 | — | — | — | — | — | never |

<!-- suite:unit -->
## unit
Run: 2026-12-07T11:43:02Z · 33/33 passed (0 failed, 0 errors, 0 skipped)
### tests.unit.test_event_rules — 6/6

<details><summary>Passed tests</summary>

- IsPublic.test_display_status_rules
- IsPublic.test_false_before_release_window
- IsPublic.test_false_for_each_violation
- IsPublic.test_true_when_published_active_approved_and_released
- ReleaseAt.test_max_of_publish_and_details
- ReleaseAt.test_none_falls_back_to_zero_semantics

</details>

### tests.unit.test_security — 12/12

<details><summary>Passed tests</summary>

- Digest.test_deterministic_and_diverging
- Digest.test_matches_sha256_hex
- ValidEmail.test_accepts_simple
- ValidEmail.test_rejects_malformed
- ValidEmail.test_rejects_over_254
- ValidPassword.test_accepts_128_char
- ValidPassword.test_accepts_12_char_mixed
- ValidPassword.test_rejects_missing_class
- ValidPassword.test_rejects_short
- ValidPassword.test_rejects_whitespace_symbol_and_overlong
- Verify.test_garbage_hash_returns_false
- Verify.test_roundtrip_and_reject

</details>

### tests.unit.test_uploads — 15/15

<details><summary>Passed tests</summary>

- ReadForm.test_multipart_files_and_fields
- ReadForm.test_rejects_duplicate_fields
- ReadForm.test_rejects_transfer_encoding
- ReadForm.test_rejects_wrong_content_type
- ReadForm.test_urlencoded_roundtrip
- ValidateAttachment.test_bad_filenames_rejected
- ValidateAttachment.test_empty_item_rejected
- ValidateAttachment.test_fake_image_rejected
- ValidateAttachment.test_fake_pdf_rejected
- ValidateAttachment.test_pixel_cap_rejected
- ValidateAttachment.test_real_jpeg_accepted
- ValidateAttachment.test_real_pdf_pages_boundaries
- ValidateAttachment.test_real_png_accepted_with_checksum
- ValidateAttachment.test_size_boundaries
- ValidateAttachment.test_suffix_mime_mismatch_rejected

</details>

### Failures

(none)
<!-- /suite:unit -->




<!-- suite:integration -->
## integration
Run: 2026-12-07T11:39:49Z · 134/134 passed (0 failed, 0 errors, 0 skipped)
### tests.integration.test_database — 5/5

<details><summary>Passed tests</summary>

- Database.test_audit_update_delete_triggers
- Database.test_legacy_schema_upgrade_preserves_data
- Database.test_log_appends_to_audit
- Database.test_migration_is_idempotent
- Database.test_seed_matches_categories_json

</details>

### tests.integration.test_auth — 28/28

<details><summary>Passed tests</summary>

- Auth.test_actual_login_and_dashboard
- Auth.test_anonymous_dashboard_denied
- Auth.test_authenticated_error_never_asks_signin
- Auth.test_contractor_login
- Auth.test_contractor_registration_requires_organisation_fields
- Auth.test_contractor_registration_with_organisation_details_succeeds
- Auth.test_cookie_httponly_samesite_local_mode
- Auth.test_cross_origin_rejected
- Auth.test_csrf_and_wrong_role_rejected
- Auth.test_guest_error_is_fullscreen_without_sidebar
- Auth.test_idle_session_expiry
- Auth.test_login_rate_limit_enforced
- Auth.test_logout_invalidates_session
- Auth.test_missing_csrf_rejected
- Auth.test_old_anonymous_session_not_authenticated
- Auth.test_public_staff_registration_denied
- Auth.test_registration_details_are_persisted
- Auth.test_registration_major_and_argon2id
- Auth.test_registration_page_renders
- Auth.test_sam_login
- Auth.test_session_rotates_after_login
- Auth.test_sql_injection_login_cannot_authenticate
- Auth.test_staff_login
- Auth.test_unicode_invalid_csrf_rejected
- Auth.test_volunteer_registration
- Auth.test_volunteer_staff_action_denied
- Auth.test_weak_password_denied
- Auth.test_wrong_password_logged

</details>

### tests.integration.test_evidence_flow — 42/42

<details><summary>Passed tests</summary>

- EvidenceAccess.test_anonymous_evidence_page_denied
- EvidenceAccess.test_contractor_evidence_page
- EvidenceAccess.test_staff_evidence_queue
- EvidenceAccess.test_volunteer_evidence_page_denied
- EvidenceFlow.test_01_valid_png_submission
- EvidenceFlow.test_02_random_storage_name
- EvidenceFlow.test_03_actual_private_file_saved
- EvidenceFlow.test_04_checksum_recorded
- EvidenceFlow.test_05_active_staff_assignment
- EvidenceFlow.test_06_duplicate_pending_submission_denied
- EvidenceFlow.test_07_duplicate_submission_leaves_one_file
- EvidenceFlow.test_08_anonymous_download_denied
- EvidenceFlow.test_09_volunteer_download_denied
- EvidenceFlow.test_10_other_contractor_download_denied
- EvidenceFlow.test_11_unassigned_staff_download_denied
- EvidenceFlow.test_12_owner_download_attachment
- EvidenceFlow.test_13_assigned_staff_download_attachment
- EvidenceFlow.test_14_direct_private_storage_url_denied
- EvidenceFlow.test_15_unassigned_staff_decision_denied
- EvidenceFlow.test_16_decision_reason_required
- EvidenceFlow.test_17_rejection_recorded
- EvidenceFlow.test_18_contractor_rejected_status
- EvidenceFlow.test_19_pdf_resubmission_after_rejection
- EvidenceFlow.test_20_assigned_staff_approval
- EvidenceFlow.test_21_approval_unlocks_contractor_status
- EvidenceFlow.test_22_decision_cannot_repeat
- EvidenceFlow.test_23_approved_account_cannot_resubmit
- EvidenceFlow.test_24_evidence_access_is_audited
- EvidenceFlow.test_25_private_filename_not_in_audit
- EvidenceFlow.test_26_fake_pdf_rejected
- EvidenceFlow.test_27_jpeg_submission_supported
- EvidenceFlow.test_28_corrupted_private_file_denied
- EvidenceUploadValidation.test_empty_attachment_rejected
- EvidenceUploadValidation.test_empty_description_rejected
- EvidenceUploadValidation.test_executable_extension_rejected
- EvidenceUploadValidation.test_fake_png_content_rejected
- EvidenceUploadValidation.test_filename_path_rejected
- EvidenceUploadValidation.test_invalid_requests_leave_no_rows
- EvidenceUploadValidation.test_mime_mismatch_rejected
- EvidenceUploadValidation.test_multipart_cross_origin_rejected
- EvidenceUploadValidation.test_multipart_csrf_rejected
- EvidenceUploadValidation.test_oversize_file_rejected

</details>

### tests.integration.test_events_flow — 40/40

<details><summary>Passed tests</summary>

- EventLifecycle.test_01_cross_contractor_event_publish_denied
- EventLifecycle.test_02_pending_contractor_can_draft
- EventLifecycle.test_03_pending_contractor_cannot_publish
- EventLifecycle.test_04_draft_additional_shift
- EventLifecycle.test_05_approved_contractor_can_draft
- EventLifecycle.test_06_approved_contractor_can_submit_event
- EventLifecycle.test_07_submitted_event_not_public_before_staff_approval
- EventLifecycle.test_08_staff_event_approval_queue
- EventLifecycle.test_09_staff_approves_submitted_event
- EventLifecycle.test_10_approved_event_detail_renders
- EventLifecycle.test_11_editor_template_renders
- EventsFlow.test_approve_refuses_expired_or_unverified_event
- EventsFlow.test_banned_owner_hides_event_and_media
- EventsFlow.test_delete_draft_image_removes_file
- EventsFlow.test_details_schedule_blocks_listing_details_and_apply
- EventsFlow.test_edit_draft_and_shift_then_submit
- EventsFlow.test_failure_after_file_save_rolls_back_file_and_database
- EventsFlow.test_four_picture_upload_and_private_access
- EventsFlow.test_image_integrity_and_cross_owner_mutation
- EventsFlow.test_image_size_limit_and_bad_extension
- EventsFlow.test_immediate_approval_find_and_details
- EventsFlow.test_invalid_picture_rolls_back_draft_and_files
- EventsFlow.test_legacy_external_poster_is_a_link_not_blocked_image
- EventsFlow.test_listing_schedule_blocks_details
- EventsFlow.test_no_future_shifts_excluded_from_find
- EventsFlow.test_order_uses_nearest_future_not_past_shift
- EventsFlow.test_picture_limit_and_pdf_rejection
- EventsFlow.test_published_images_and_details_immutable
- EventsFlow.test_release_time_passed_opens_both
- EventsFlow.test_scheduled_image_hidden_until_same_release
- EventsFlow.test_staff_tables_have_labels_and_details
- EventsFlow.test_undersubscribed_prioritized_over_full_earlier
- ScheduledPublish.test_01_scheduled_event_created
- ScheduledPublish.test_02_submitted
- ScheduledPublish.test_03_hidden_before_approval
- ScheduledPublish.test_04_staff_approved
- ScheduledPublish.test_05_still_hidden_until_release
- ScheduledPublish.test_06_release_window_recorded
- ScheduledPublish.test_07_home_priority_listing
- ScheduledPublish.test_08_contractor_dashboard_my_events

</details>

### tests.integration.test_applications_flow — 15/15

<details><summary>Passed tests</summary>

- ApplicationsFlow.test_distinct_completed_events_not_multiple_shifts
- ApplicationsFlow.test_profile_edit_and_owned_application_permission
- ApplicationsFlow.test_waitlist_does_not_use_capacity
- ApplicationsFlow.test_waitlist_status_both_sides_and_promotion
- AttendanceFlow.test_01_volunteer_application
- AttendanceFlow.test_02_duplicate_application_rejected
- AttendanceFlow.test_03_applicant_acceptance
- AttendanceFlow.test_04_future_attendance_denied
- AttendanceFlow.test_05_cross_user_withdrawal_denied
- AttendanceFlow.test_06_cross_contractor_application_action_denied
- AttendanceFlow.test_07_nine_verified_events_initially
- AttendanceFlow.test_08_attendance_confirmation_awards_senior
- AttendanceFlow.test_09_duplicate_attendance_denied
- AttendanceFlow.test_10_reversal_requires_reason
- AttendanceFlow.test_11_reversal_recomputes_senior

</details>

### tests.integration.test_rendering — 4/4

<details><summary>Passed tests</summary>

- Rendering.test_contractor_events_webp_signature
- Rendering.test_demo_events_have_distinct_photos_and_descriptions
- Rendering.test_page_sections_are_not_repeated
- Rendering.test_status_css_classes_complete

</details>

### Failures

(none)
<!-- /suite:integration -->


<!-- suite:system -->
## system
Run: 2026-12-07T11:39:57Z · 17/17 passed (0 failed, 0 errors, 0 skipped)
### tests.system.test_security_posture — 11/11

<details><summary>Passed tests</summary>

- Posture.test_audit_excludes_passwords_and_raw_session
- Posture.test_ban_requires_reason
- Posture.test_ban_revokes_live_sessions
- Posture.test_csp_disallows_scripts
- Posture.test_forged_host_rejected
- Posture.test_private_credentials_not_served
- Posture.test_private_db_not_served
- Posture.test_search_injection_does_not_damage_db
- Posture.test_source_code_not_served
- Posture.test_static_path_traversal_rejected
- Posture.test_stored_xss_escaped

</details>

### tests.system.test_golden_path — 5/5

<details><summary>Passed tests</summary>

- GoldenPath.test_01_public_home_renders_in_english
- GoldenPath.test_02_ten_image_categories_present
- GoldenPath.test_03_guide_and_css_render
- GoldenPath.test_04_all_role_nav_links_are_pages
- GoldenPath.test_05_volunteer_growth_spine

</details>

### tests.system.test_concurrency — 1/1

<details><summary>Passed tests</summary>

- Capacity.test_concurrent_last_slot_acceptance

</details>

### Failures

(none)
<!-- /suite:system -->


<!-- suite:system-browser -->
## system-browser
Run: never
<!-- /suite:system-browser -->

<!-- suite:acceptance -->
## acceptance
Run: never
<!-- /suite:acceptance -->

