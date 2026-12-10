
# Supabase setup for student rosters and attendance

Student names and register numbers are sensitive roster data. Keep roster imports
in the authorized Supabase project and out of application source, repository SQL,
and public build assets. Staff and Principal attendance use the shared Supabase
classes.

1. If this project has not been initialized, review and run the supplied
   `schema.sql` once as `postgres`. Do not rerun this initial schema on an
   existing project.
2. Replace the placeholder email in `bootstrap_principal.sql` with the approved
   Principal Auth email. If the project has no approved Principal, run
   [`bootstrap_principal.sql`](./bootstrap_principal.sql) as `postgres`. It
   targets the Principal account supplied for this setup and stops if another
   approved Principal already exists.
3. Run [`management_update.sql`](./management_update.sql) as `postgres`. It
   adds the account-list and account-approval RPCs used by the app.
4. Import the authorized student roster directly into the protected Supabase
   project using the institution's approved private import process. Verify active
   enrollments and class membership there; do not commit the workbook or a
   student-list seed file to this repository.
5. Review and apply [`staff_all_class_access_update.sql`](./staff_all_class_access_update.sql)
   as `postgres`. It gives all approved Staff access to every shared class and
   keeps HOD access scoped to assigned departments. Principal approval is still
   required for Staff accounts; no per-class assignment is required.
6. Sign in as Principal and approve pending Staff accounts as Staff without
   selecting a class. Existing approved Staff receive all-class access as soon
   as the migration is applied.
7. Sign in to an approved Staff account and open any shared class. Marks are
   saved to the cloud session; Principal can review the same date/hour and see
   the submitted Staff identity and attendance details. Student names are not
   shown when no shared backend class is available.

The Principal dashboard also offers **Reject account** for pending Staff or HOD
accounts. It marks the account rejected and deactivates its access. The connected
project has the
[`reject_pending_account_update.sql`](./reject_pending_account_update.sql)
migration applied and verified; review and approve it before applying to another
live database.

The app lists classes whose academic dates include the selected attendance date.
