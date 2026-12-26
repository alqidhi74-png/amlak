---
name: Mockup test isolation
description: Why component tests must remain separate from preview discovery and runtime.
---

Keep component tests out of the mockup gallery and use a separate test configuration from the preview server.

**Why:** The gallery discovers TSX modules automatically; treating a test as a mockup can pull test-only code into the browser. The preview configuration also requires managed routing and port variables that component tests should not need.

**How to apply:** When adding test file conventions or changing discovery, preserve this separation. In DOM-only tests, stub layout-only browser APIs rather than changing application behavior to accommodate the test environment.
