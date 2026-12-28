# Language reporting

Run `node scripts/language-report.mjs 2027-01-01 2027-02-01 /path/to/runtime-log-export` with STRIPE_REPORT_KEY set privately to a restricted read-only Stripe key. Dates are UTC, end exclusive. Use a Vercel runtime log export covering exactly those dates, with one copy of each event. Omit the log path for checkout metrics alone. Keep the export private.

A visit is a browser tab using a language for the first time during a session. Changing languages counts once in each. Blocked requests and limited log retention can undercount visits. A checkout is a created Plywave Stripe Checkout Session with language metadata. The report attributes orders to the checkout language and session creation period. Gross initial USD is the total paid at checkout before fees, refunds or disputes. It excludes subscription renewals. Rerun after pending sessions close. Only aggregate counts are printed.

Run `node scripts/test-international.mjs` to test checkout and access offline. The fixtures make no network requests.
