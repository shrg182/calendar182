# 12. Dates and calendar rules

A calendar program must distinguish a named date from an exact moment. Confusing the two can move a note to the wrong day even when every individual timestamp looks valid.

## A civil date and an instant

A **civil date** is a date in a calendar, such as `2026-12-02`. An **instant** is a specific point on the global timeline, such as `2026-12-03T00:00:00Z`. `Z` indicates UTC.

Calendar182 notes belong to civil-date keys. [`dateKey()`](../src/calendar.ts) builds the key from year, month and day components. It does not convert the selected date into a UTC timestamp first.

Imagine choosing December 2 near midnight in one time zone. Converting that moment to UTC can change the printed date. That is appropriate for describing an instant, but inappropriate if the intended note label is simply “December 2.”

JavaScript's `Date` represents an instant, while methods can interpret its components in local time or UTC. Code that needs a civil date must be deliberate about how it uses that object. The project constructs many calendar navigation dates at local noon to reduce common midnight-boundary problems; noon is a practical convention, not a universal solution to every historical time-zone transition.

## Time zones and daylight saving

`America/Detroit` is an **IANA time-zone identifier**. It describes rules across dates, including seasonal offset changes. An offset such as UTC−5 describes a difference at a particular time; it does not capture all those rules.

A local day during a daylight-saving transition may have 23 or 25 elapsed hours. Advancing a calendar date and adding exactly 86,400,000 milliseconds are therefore different operations. The date-navigation code and tests cover several month, leap-year and DST boundaries.

Scheduling also needs a saved zone. “After the month ends” must mean the end of the month somewhere specific. Our portable schedule uses its saved zone rather than silently adopting the device's latest travel location.

## Lunar display and Shensha calculations have different implementations

The current [`calendar.ts`](../src/calendar.ts) uses `lunar-javascript` with civil year/month/day inputs for lunar labels and displayed solar-term dates under the project's UTC+8 reference. Its 2026 comparisons use [the stored HKO fixture](../tests/fixtures/hko-2026.json), exercised in [`labels.test.ts`](../tests/labels.test.ts).

Separately, [`shensha.ts`](../src/shensha.ts) implements pillar and matching conventions, including an approximate solar-longitude calculation for twelve jie boundaries and a selected-zone noon rule. Do not infer that the display library's 2026 fixture independently validates every Shensha boundary calculation.

A **convention** is a chosen interpretation of a rule. For example, the code changes the day pillar at civil midnight and treats the two parts of 子 hour within that civil-date convention. Its year/month pillar boundaries follow its term/noon convention rather than simply January 1. Those choices affect results and should be documented before changing them.

Tests against a copied older implementation establish compatibility with that implementation. Tests against independent reference data address a different question. Neither should be inflated into universal astronomical or traditional-rule certification.

## Try classifying information

| Value | Interpretation |
| --- | --- |
| `2026-12-02` on a note | Civil-date key |
| `2027-01-01T05:00:00Z` | Instant, expressed in UTC |
| `America/Detroit` | Time-zone rule set |
| “Day changes at midnight” | Calculation convention |

**Check your understanding:** If you travel, should a note explicitly assigned to December 2 automatically become a December 3 note? **Answer:** No. Its civil-date identity should remain stable. An actual timestamp may display differently in the new zone.

Current automatic birthday-to-pillars generation remains deferred; manual matching and future planned inputs should not be confused. Read current code and [the handoff](../calendar/HANDOFF.md) alongside older calculation audits.

Continue with [interface design and accessibility](13-interface-and-accessibility.md).
