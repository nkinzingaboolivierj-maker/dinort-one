-- The credential verifier role must not be able to read the whole schema.
-- It gets exactly one view, and that view only exposes active credentials.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM dinort_verifier;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM dinort_verifier;
GRANT SELECT ON credential_verification TO dinort_verifier;

-- The runtime role must not be able to change the schema or switch off a policy.
REVOKE CREATE ON SCHEMA public FROM dinort_app;
