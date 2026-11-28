# Restful-booker defect report

| | |
| --- | --- |
| System under test | [Restful-booker](https://restful-booker.herokuapp.com) (public practice API) |
| Source reviewed | [mwinteringham/restful-booker](https://github.com/mwinteringham/restful-booker), `routes/index.js` |
| Test suite | `tests/api/restful-booker` in this repository |
| Prepared by | Dipa Shah |

Restful-booker is a practice API with deliberate defects. Each defect below gives the steps to reproduce it, the expected and actual results, and the automated test that tracks it. Tests for open defects are marked with `test.fail()`, so the suite stays green while a defect is open and turns red as soon as it is fixed.

Severity scale: **High** = security or data-integrity risk; **Medium** = wrong behaviour a client is likely to rely on; **Low** = convention or documentation mismatch.

## Summary

| ID | Title | Severity | Automated test |
| --- | --- | --- | --- |
| BUG-01 | A failed login returns 200 OK | Medium | `auth.spec.ts` |
| BUG-02 | Validation failures on create return 500 | Medium | `create-booking.spec.ts` |
| BUG-03 | Date filters exclude the boundary date, contradicting the docs | Low | `get-booking.spec.ts` |
| BUG-04 | Deleting an unknown booking returns 405 | Low | `delete-booking.spec.ts` |
| BUG-05 | Auth tokens never expire | High | Manual (see steps) |
| BUG-06 | An invalid date in a filter causes a server error | Medium | To confirm |

---

## BUG-01: A failed login returns 200 OK

**Endpoint:** `POST /auth`

**Steps**
1. `POST /auth` with body `{"username":"admin","password":"wrong"}`.

**Expected:** `401 Unauthorized`.
**Actual:** `200 OK` with body `{"reason":"Bad credentials"}`.

**Impact:** clients and monitoring that check the status code treat a failed login as a success. Clients must inspect the body to detect failure.

---

## BUG-02: Validation failures on create return 500

**Endpoint:** `POST /booking`

**Steps**
1. `POST /booking` with a valid booking body but no `lastname`.

**Expected:** `400 Bad Request` with a message naming the missing field.
**Actual:** `500 Internal Server Error`.

**Impact:** a client error is reported as a server fault. That hides the cause from the caller and inflates server-error alerts. Note that `PUT /booking/{id}` does return 400 for the same problem, so the two endpoints are inconsistent.

---

## BUG-03: Date filters exclude the boundary date, contradicting the docs

**Endpoint:** `GET /booking?checkin=…&checkout=…`

**Steps**
1. Create a booking with check-in `2031-03-10`.
2. `GET /booking?checkin=2031-03-10`.

**Expected:** the booking is listed. The API docs describe the check-in filter as "greater than or equal" and the check-out filter as "less than or equal".
**Actual:** the booking is not listed. The code uses strict comparisons (`$gt` and `$lt`).

**Impact:** searches for bookings starting or ending on a given day silently miss them.

---

## BUG-04: Deleting an unknown booking returns 405

**Endpoint:** `DELETE /booking/{id}`

**Steps**
1. Get a token from `POST /auth`.
2. `DELETE /booking/999999999` with `Cookie: token=<token>`.

**Expected:** `404 Not Found`.
**Actual:** `405 Method Not Allowed`, which wrongly suggests DELETE is not supported. `PUT` and `PATCH` on unknown ids behave the same way.

---

## BUG-05: Auth tokens never expire

**Endpoint:** `POST /auth`, then any protected endpoint

**Steps**
1. Get a token from `POST /auth`.
2. Wait 24 hours (or any period).
3. `PUT /booking/{id}` with `Cookie: token=<token>`.

**Expected:** `403` after a defined session lifetime.
**Actual:** the token still works. Tokens are kept in memory with no expiry until the server restarts.

**Impact:** a leaked token gives permanent write access. Not automated, because a meaningful test would have to wait for an expiry period.

---

## BUG-06: An invalid date in a filter causes a server error *(suspected, to confirm)*

**Endpoint:** `GET /booking?checkin=not-a-date`

**Steps**
1. `GET /booking?checkin=not-a-date`.

**Expected:** `400 Bad Request`.
**Suspected actual:** a server error. The code converts the value with `new Date(...).toISOString()`, which throws on an invalid date. Reproduce against the live service before raising.

---

## Observations (not defects, but worth knowing)

| ID | Observation |
| --- | --- |
| OBS-01 | `GET /ping` returns `201 Created` rather than `200 OK`. |
| OBS-02 | `POST /booking` returns `200 OK` rather than `201 Created`. |
| OBS-03 | Identical bookings can be created repeatedly; nothing prevents duplicates. |
| OBS-04 | `DELETE /booking/{id}` returns `201 Created` rather than `200` or `204`. |
| OBS-05 | `PATCH` skips the validation that `PUT` applies, so it may accept bad data. Exploratory testing is still to do. |
| OBS-06 | Text fields are stored as sent. Check whether markup such as `<script>` is returned unescaped. |
| OBS-07 | The SOAP calculator works on 32-bit integers. Try `Add(2147483647, 1)` to see how it handles overflow. |
