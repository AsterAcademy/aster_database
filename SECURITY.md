# Security

Do not open a public issue for a vulnerability that could expose student data,
credentials, private submissions, or authorization weaknesses. Report it
privately to the Aster Academy repository administrators.

Never commit Supabase service-role keys, production access tokens, student
records, or exported gradebooks. Rotate any secret that is accidentally
disclosed.

This project is designed with server-side permission checks, PostgreSQL row
level security, private object storage, immutable event records, and audit
logging. Those controls must be reviewed against the configured production
environment before launch. The repository does not claim formal regulatory
compliance.
