# Database

The only place that opens the database.

- `migrations`: numbered SQL files. Never edit one that has been applied.
- `src`: safe access. Customer data always goes through `inWorkspace`.
- `sample-data`: made-up data for tests and demos (task 3.1).
