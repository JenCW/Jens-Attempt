# lessons — sales workspace

## 2026-06-11 — queue rebuild

Two lessons from tonight's queue rebuild, both paid for in retries. First: a bad voice reference poisons everything downstream — the whole first batch was written against copy Jen had already rejected, so every draft, the staging, and the playbook examples built on it inherited the wrong voice (and a live phone number the rules ban); validate the reference itself against Jen's actual approval before building a playbook or a batch on top of it. Second: live-surface state must be validated against live GETs, never inferred from repo files — attempt 3 looked clean on disk while the live approval queue still held the rejected attempt-2 copy with (949) 506-5900 in it, one click from sending; the repo and the deployed surface are two different systems, and only a fresh GET against the deployed API counts as evidence of what Jen will actually approve.
