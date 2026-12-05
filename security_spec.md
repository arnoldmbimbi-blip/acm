# Security Specification — ACM Creative Évolution

## 1. Data Invariants
1. **Projects (`/projects/{projectId}`)**:
   - Public visitors can only `get` or `list` documents where `published == true`.
   - Draft projects (`published == false`) are strictly restricted to the verified admin (`arnoldmbimbi@gmail.com` with `email_verified == true`).
   - Every project must have `ownerId == request.auth.uid`, valid `category`, bounded string lengths, and server-verified `createdAt` / `updatedAt` timestamps.
2. **Site Settings (`/settings/site`)**:
   - Only the singleton document ID `'site'` is publicly readable (`get`). `list` is disabled.
   - Only verified admins can create or update `settings/site`, with bounded `parcours` (max 15 items) and `socials` (max 10 items) arrays.
3. **Contact Messages (`/contactMessages/{messageId}`)**:
   - PII (`name`, `email`, `message`) is strictly isolated: `get`, `list`, `update`, and `delete` are denied for everyone except the verified admin.
   - Visitors can only `create` new messages with `status == 'new'`, `createdAt == request.time`, and strict field/length limits (`hasAll` + `hasOnly`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Project Create**: Payload adds `isAdminApproved: true` -> Rejected by `hasOnly(...)`.
2. **Identity Spoofing on Project Create**: Payload sets `ownerId` to another UID -> Rejected by `ownerId == request.auth.uid`.
3. **Unverified Admin Email Spoof**: Token has `email == 'arnoldmbimbi@gmail.com'` and `email_verified == false` -> Rejected by `email_verified == true`.
4. **Resource Exhaustion / 1MB ID Poisoning**: Document ID is 200+ characters or contains `/` -> Rejected by `isValidId(projectId)`.
5. **Giant String Payload on Project Description**: `descFr` > 1000 chars -> Rejected by `.size() <= 1000`.
6. **Unauthorized Draft Scraping (`list`)**: Unauthenticated `list` query without `where('published', '==', true)` -> Rejected because `allow list` checks `resource.data.published == true || isBootstrappedAdmin()`.
7. **PII Leak Attempt on `contactMessages`**: Non-admin authenticated user attempts `get` or `list` on `/contactMessages/{id}` -> Rejected (`isBootstrappedAdmin()` only).
8. **Fake Message Status on Create**: Visitor submits `status: 'archived'` -> Rejected by `incoming().status == 'new'`.
9. **Client Timestamp Forgery**: `createdAt` set to past/future string or client `Date` -> Rejected by `incoming().createdAt == request.time`.
10. **Immutable Field Mutation on Update**: Admin or user tries changing `ownerId` or `createdAt` on project update -> Rejected by `incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt`.
11. **Unbounded Array Injection on Settings**: `parcours` array with 50 items -> Rejected by `data.parcours.size() <= 15`.
12. **Arbitrary Settings Document Path**: Attempt to read or write `/settings/otherDoc` -> Rejected by `settingId == 'site'`.
