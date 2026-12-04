# Design

- **Synchronous answer.** `POST /api/chat/messages` stores the message and answers inside the same request (≤ 20 s). No `pending_job` worker yet: one process on Liara, fewer moving parts. The publish check (owner, newer message) still runs before writing the answer.
- **Live updates by polling** every 2 s (`GET /api/chat`), the fallback named in architecture §6.5. SSE can replace it later with the same view-model.
- **Model use.** `understand` (JSON, values limited to catalog vocabulary) and `compose` only for knowledge answers; stock, order, catalog and referral texts are fixed templates from the PRD. `verifyComposed` rejects new numbers or stock/promise words.
- **Fake model** (`MODEL_PROVIDER=fake` or no key): rule-based understanding; good enough for the demo and tests.
- **Shopping (EP-08) basics included:** recommendation by attributes and alternatives for out-of-stock variants (max 3, fresh in-stock only). Images and Purchase Rescue stay in `add-shopping-assistance`.
- Test switch `referral_write_fail` (table `test_switch`, value `on`) forces the referral failure state (H10).
