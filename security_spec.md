# Street Brawl — Firestore Security Specification

## 1. Data Invariants
1. A `PlayerProfile` at `/users/{userId}` can only be read, created, updated, or deleted by its verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. `UserPrivateInfo` (containing `email`) is strictly isolated under `/users/{userId}/private/info` and accessible only by the verified owner.
3. Collection `list` queries on `/users` and `/users/{userId}/private` are explicitly denied (no user enumeration or scraping).
4. `ownerId` and `createdAt` are immutable after document creation.
5. `createdAt` and `updatedAt` must equal server `request.time`.
6. `unlockedFighters` is strictly bounded (`size >= 3 && size <= 7`) and restricted via `hasOnly` to the 7 known fighter IDs.
7. Numeric stats are bounded integers preventing overflow/poisoning payloads.
8. Unknown/shadow fields (`isAdmin`, `role`, `ghost`) are rejected on both create and update.

## 2. Adversarial ("Dirty Dozen") Payloads Rejected (`PERMISSION_DENIED`)
1. Unauthenticated read of `/users/alice`.
2. Authenticated user `bob` reading `/users/alice`.
3. Unverified email user creating `/users/unverifiedUser`.
4. Spoofed `ownerId` (`ownerId: "alice"`) when `request.auth.uid == "bob"`.
5. Shadow/ghost field injection (`isAdmin: true`) during profile creation.
6. Shadow/ghost field injection (`role: "owner"`) during profile update.
7. Invalid document ID containing path/poison characters (`users/alice$bad!`).
8. Mutating immutable `ownerId` or `createdAt` during update.
9. Client-forged timestamp (`updatedAt: "2020-01-01T00:00:00Z"` instead of `request.time`).
10. Oversized `displayName` (> 40 chars).
11. Unbounded/invalid `unlockedFighters` (`["fahd", "hacker_fighter"]` or > 7 entries).
12. Listing `/users` collection or reading `/users/alice/private/info` as `bob`.
