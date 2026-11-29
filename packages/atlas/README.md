# @emerge/atlas

A foundation layer of dated, sourced facts: Earth's history, the evolution of life, the emergence of intelligence, human civilization, and artificial intelligence. Curated timelines pick events out of it by `id`.

First understand what happened in the natural world. Then see how intelligence emerged from it. Finally, see how humans recreate intelligence artificially.

All events live in [`foundation.yaml`](foundation.yaml). The field reference is at the top of that file.

```bash
pnpm --filter @emerge/atlas validate   # check ids, fields, dates and ordering
pnpm --filter @emerge/atlas print      # human-readable list
```

## Emergence layer

[`emergence.yaml`](emergence.yaml) picks events from `foundation.yaml` by id and says how each mattered for the emergence of intelligence: its `track`, `capability`, `role` and `basis`. It only interprets and never repeats facts, so Layer 1 stays neutral. Entries follow the order of `foundation.yaml`. The field reference is at the top of that file, and `layer2-review.md` records the selection.

## Principles

- Events are the primary records. Organisms, people and systems appear as `examples`.
- Include important environmental and geological changes, even when they are not directly about intelligence.
- Don't force every biological event to correspond to an AI algorithm.
- Dates follow current scientific evidence. Prefix `start` with `~` when it is known only roughly, `?` when the date itself is doubtful or disputed, and `?~` for both. Put the range of published estimates in `note`.
- Evolution is a branching process, not a linear progression toward humans.
- Every event needs a datable `start` and a `source`. Themes and slow processes without a datable first appearance don't belong here.

## Notes on interpretation

- Dates are not equally certain. Geological dates may be well established, while the origins of life, nervous systems, language and some behavioral capabilities remain uncertain.
- An event is not necessarily a single moment. Many evolutionary transitions occurred gradually across populations and millions of years. Use `end` only when the event itself lasted that long, not when its date is merely uncertain.
- `examples` are illustrations, not necessarily direct ancestors.
- Intelligence is not a single trait. Sensing, movement, learning, memory, planning, social behavior and language evolved in different forms and at different times.
- The AI section records humanity's attempts to understand and recreate aspects of intelligence. It is not the final stage of biological evolution.

## Conventions

- Position in the list is the index. No index number is stored, so events can be inserted or removed freely.
- `id` is a stable slug. Curated timelines reference events by `id`, never by position.
- The list is ordered by `start`. The validator enforces this.
- `start` is a calendar year. Dates given as years ago are converted with 1950 as the base for events younger than about 100,000 years. For older events the offset is smaller than the uncertainty and is ignored.
- A trailing `# VERIFY` on a source means it was written from memory and needs checking.
