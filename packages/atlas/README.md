# @emerge/atlas

A foundation layer of dated, sourced facts, in three neutral lists: physical events ([`nature.yaml`](content/foundations/nature.yaml): the cosmos, Earth, life, animals and early humans), human and machine events ([`history.yaml`](content/foundations/history.yaml): culture, science and AI) and [`algorithms.yaml`](content/foundations/algorithms.yaml). Curated timelines pick events out of it by `id`.

First understand what happened in the natural world. Then see how intelligence emerged from it. Finally, see how humans recreate intelligence artificially.

Events live in `nature.yaml` and `history.yaml`, which together form one list ordered by date. The field reference is at the top of `nature.yaml`.

```bash
pnpm --filter @emerge/atlas validate   # check ids, fields, dates and ordering
pnpm --filter @emerge/atlas print      # human-readable list
```

## Pathways layer

[`content/pathways.yaml`](content/pathways.yaml) picks events from `nature.yaml` or `history.yaml` by id and says how each mattered for the emergence of intelligence: its `track`, `capability`, `role` and `basis`. It only interprets and never repeats facts, so Layer 1 stays neutral. Entries follow the order of `nature.yaml`, then `history.yaml`. The field reference is at the top of that file.

An event is included when at least one of these holds, and the reason fits in one line:

1. It introduced or enabled a capability: sensing, signaling, memory, learning, planning, social behavior, language, symbols, tools, computation.
2. It is a widely argued precondition or amplifier of such a capability, such as energy, body plan, ecology or institutions.
3. (Science and machine tracks) It changed how intelligence is understood, measured or recreated.

Events with no direct, citable link to intelligence, such as pure geology, chronology or dispersal, are left out. Entries whose basis is `hypothesis` or `debated` need a `source` for the interpretation.

## Profiles

[`content/profiles/`](content/profiles/) holds one file per subject, named by its event id, such as `last-universal-common-ancestor.yaml`. A profile describes the subject in sourced fields grouped by aspect: setting, body, energy, information, behavior, reproduction, threats and community. Each field has a `value`, a `basis` (`consensus`, `hypothesis` or `debated`) and a `source`, and may list `alternatives`. Where the evidence supports only a best-fit reconstruction, the field says `hypothesis`. `open_questions` lists what is not known, so a story built from a profile does not invent it as fact.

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
