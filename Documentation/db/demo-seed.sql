DO $$
DECLARE
    v_project_id UUID;
    v_req_type_id UUID;
    v_issue_type_id UUID;
    v_test_type_id UUID;
    v_priority_field UUID;
    v_status_field UUID;
    v_description_field UUID;
    v_acceptance_field UUID;
    v_verifies_type_id UUID;
    v_blocks_type_id UUID;
    v_relates_type_id UUID;
BEGIN
    SELECT p.id
    INTO v_project_id
    FROM project p
    ORDER BY p.created_at
    LIMIT 1;

    IF v_project_id IS NULL THEN
        INSERT INTO project (name, project_key)
        VALUES ('Demo Requirements Project', 'DEMO')
        RETURNING id INTO v_project_id;
    END IF;

    INSERT INTO artifact_type (project_id, name, prefix, system_type)
    VALUES
        (v_project_id, 'Requirement', 'REQ', true),
        (v_project_id, 'Issue', 'ISSUE', true),
        (v_project_id, 'Test Case', 'TEST', true)
    ON CONFLICT (project_id, name) DO NOTHING;

    SELECT at.id INTO v_req_type_id
    FROM artifact_type at
    WHERE at.project_id = v_project_id AND at.name = 'Requirement';

    SELECT at.id INTO v_issue_type_id
    FROM artifact_type at
    WHERE at.project_id = v_project_id AND at.name = 'Issue';

    SELECT at.id INTO v_test_type_id
    FROM artifact_type at
    WHERE at.project_id = v_project_id AND at.name = 'Test Case';

    INSERT INTO artifact_field_definition (
        artifact_type_id,
        field_key,
        display_name,
        field_type,
        required,
        system_field,
        sort_order
    )
    VALUES
        (v_req_type_id, 'priority', 'Priority', 'select', true, true, 1),
        (v_req_type_id, 'status', 'Status', 'select', true, true, 2),
        (v_req_type_id, 'description', 'Description', 'text', true, true, 3),
        (v_req_type_id, 'acceptance_criteria', 'Acceptance Criteria', 'text', false, false, 4)
    ON CONFLICT (artifact_type_id, field_key) DO NOTHING;

    INSERT INTO artifact (project_id, artifact_type_id, artifact_number, title, created_by)
    VALUES
        (v_project_id, v_req_type_id, 1, 'Users are logged out after 15 minutes of inactivity', 'demo.pm'),
        (v_project_id, v_req_type_id, 2, 'Authentication must support password reset by email', 'demo.pm'),
        (v_project_id, v_req_type_id, 3, 'System must prevent duplicate login timeout requirements', 'demo.pm'),
        (v_project_id, v_issue_type_id, 1, 'Login session timeout is not consistently enforced', 'demo.qa'),
        (v_project_id, v_test_type_id, 1, 'Verify inactive users are logged out after timeout', 'demo.qa'),
        (v_project_id, v_test_type_id, 2, 'Verify password reset email flow', 'demo.qa')
    ON CONFLICT (project_id, artifact_type_id, artifact_number) DO NOTHING;

    SELECT afd.id INTO v_priority_field
    FROM artifact_field_definition afd
    WHERE afd.artifact_type_id = v_req_type_id AND afd.field_key = 'priority';

    SELECT afd.id INTO v_status_field
    FROM artifact_field_definition afd
    WHERE afd.artifact_type_id = v_req_type_id AND afd.field_key = 'status';

    SELECT afd.id INTO v_description_field
    FROM artifact_field_definition afd
    WHERE afd.artifact_type_id = v_req_type_id AND afd.field_key = 'description';

    SELECT afd.id INTO v_acceptance_field
    FROM artifact_field_definition afd
    WHERE afd.artifact_type_id = v_req_type_id AND afd.field_key = 'acceptance_criteria';

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_priority_field, to_jsonb('High'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 1
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_status_field, to_jsonb('In Review'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 1
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_description_field, to_jsonb('Inactive authenticated users must be automatically logged out after 15 minutes.'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 1
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_acceptance_field, to_jsonb('Given an authenticated user is inactive for 15 minutes, the session ends and the user must log in again.'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 1
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_priority_field, to_jsonb('Medium'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 2
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_status_field, to_jsonb('Draft'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 2
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_description_field, to_jsonb('Users must be able to request a password reset email from the login screen.'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 2
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_priority_field, to_jsonb('Low'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 3
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_status_field, to_jsonb('Suspect'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 3
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO artifact_field_value (artifact_id, field_definition_id, value)
    SELECT a.id, v_description_field, to_jsonb('This may duplicate the login timeout requirement and should be reviewed.'::text)
    FROM artifact a
    WHERE a.project_id = v_project_id
      AND a.artifact_type_id = v_req_type_id
      AND a.artifact_number = 3
    ON CONFLICT (artifact_id, field_definition_id) DO UPDATE SET value = EXCLUDED.value;

    INSERT INTO relationship_type (
        project_id,
        name,
        forward_label,
        reverse_label,
        directional,
        system_type
    )
    VALUES
        (v_project_id, 'verifies', 'verifies', 'is verified by', true, true),
        (v_project_id, 'blocks', 'blocks', 'is blocked by', true, true),
        (v_project_id, 'relates_to', 'relates to', 'relates to', false, true)
    ON CONFLICT (project_id, name) DO NOTHING;

    SELECT rt.id INTO v_verifies_type_id
    FROM relationship_type rt
    WHERE rt.project_id = v_project_id AND rt.name = 'verifies';

    SELECT rt.id INTO v_blocks_type_id
    FROM relationship_type rt
    WHERE rt.project_id = v_project_id AND rt.name = 'blocks';

    SELECT rt.id INTO v_relates_type_id
    FROM relationship_type rt
    WHERE rt.project_id = v_project_id AND rt.name = 'relates_to';

    INSERT INTO artifact_relationship (
        project_id,
        source_artifact_id,
        target_artifact_id,
        relationship_type_id,
        created_by
    )
    SELECT v_project_id, req.id, test.id, v_verifies_type_id, 'demo.pm'
    FROM artifact req
    CROSS JOIN artifact test
    WHERE req.project_id = v_project_id
      AND test.project_id = v_project_id
      AND req.artifact_type_id = v_req_type_id
      AND test.artifact_type_id = v_test_type_id
      AND req.artifact_number = 1
      AND test.artifact_number = 1
    ON CONFLICT (source_artifact_id, target_artifact_id, relationship_type_id) DO NOTHING;

    INSERT INTO artifact_relationship (
        project_id,
        source_artifact_id,
        target_artifact_id,
        relationship_type_id,
        created_by
    )
    SELECT v_project_id, issue.id, req.id, v_blocks_type_id, 'demo.qa'
    FROM artifact issue
    CROSS JOIN artifact req
    WHERE issue.project_id = v_project_id
      AND req.project_id = v_project_id
      AND issue.artifact_type_id = v_issue_type_id
      AND req.artifact_type_id = v_req_type_id
      AND issue.artifact_number = 1
      AND req.artifact_number = 1
    ON CONFLICT (source_artifact_id, target_artifact_id, relationship_type_id) DO NOTHING;

    INSERT INTO artifact_relationship (
        project_id,
        source_artifact_id,
        target_artifact_id,
        relationship_type_id,
        created_by
    )
    SELECT v_project_id, req1.id, req3.id, v_relates_type_id, 'demo.pm'
    FROM artifact req1
    CROSS JOIN artifact req3
    WHERE req1.project_id = v_project_id
      AND req3.project_id = v_project_id
      AND req1.artifact_type_id = v_req_type_id
      AND req3.artifact_type_id = v_req_type_id
      AND req1.artifact_number = 1
      AND req3.artifact_number = 3
    ON CONFLICT (source_artifact_id, target_artifact_id, relationship_type_id) DO NOTHING;
END $$;

SELECT 'projects' AS table_name, COUNT(*) AS count FROM project
UNION ALL
SELECT 'artifact_types', COUNT(*) FROM artifact_type
UNION ALL
SELECT 'artifacts', COUNT(*) FROM artifact
UNION ALL
SELECT 'relationships', COUNT(*) FROM artifact_relationship;
