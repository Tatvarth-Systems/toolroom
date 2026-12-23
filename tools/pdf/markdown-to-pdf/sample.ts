/** Text to try the tool with. It uses everything that the page describes. */
export const SAMPLE = `---
title: Community garden handbook
---

# Community garden handbook

Welcome to the garden. This short guide covers **opening hours**, shared tools and what to do before you leave. Questions go to [the committee](mailto:garden@example.com).

## Opening hours

| Season | Gate opens | Gate closes |
| --- | ---: | ---: |
| March to May | 7:00 | 19:00 |
| June to August | 6:00 | 21:00 |
| September to November | 7:30 | 18:00 |

> The gate locks by itself. Take your key with you, even for five minutes.

## Before you leave

- [x] Water your bed
- [ ] Put the tools back, clean and dry
- [ ] Close the tap behind the shed

### If something breaks

1. Take a photo.
2. Write down the tool number.
3. Leave both in the blue box.

<!-- pagebreak -->

## Watering plan

The timer reads its plan from a small file:

\`\`\`json
{ "beds": [1, 2, 3], "minutes": 12, "start": "06:15" }
\`\`\`

The comment above this heading starts a new page, so the plan can be pinned to the shed on its own.
`;
