# Test setup

`integration-global-setup.ts` starts a disposable PostgreSQL Testcontainer,
applies the checked-in Drizzle migrations, and provides its URL to integration
test workers. `integration-setup.ts` installs that URL and test-only values for
the environment variables required while the application modules load.

The integration suite requires Docker (or a compatible Testcontainers runtime).
The container is stopped when the Vitest run finishes.
