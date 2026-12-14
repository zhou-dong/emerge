# @emerge/atlas

A foundation layer of dated, sourced facts, in three neutral lists: physical events ([`nature.yaml`](content/foundations/nature.yaml): the cosmos, Earth, life, animals and early humans), human and machine events ([`history.yaml`](content/foundations/history.yaml): culture, science and AI) and [`algorithms.yaml`](content/foundations/algorithms.yaml). Curated timelines pick events out of it by `id`.

First understand what happened in the natural world. Then see how intelligence emerged from it. Finally, see how humans recreate intelligence artificially.

Events live in `nature.yaml` and `history.yaml`, which together form one list ordered by date. The field reference is at the top of `nature.yaml`.

```bash
pnpm --filter @emerge/atlas validate   # check ids, fields, dates and ordering
pnpm --filter @emerge/atlas print      # human-readable list
```

## Storyline

[`content/storyline.yaml`](content/storyline.yaml) is the main storyline: a short list of chapters, each one a step in how intelligence emerged. A chapter lists a few key events and algorithms by id, and gives each a one-line `contribution` saying why it matters. It only interprets and never repeats facts, so the foundations stay neutral. The field reference is at the top of that file.

An item is included when the reason fits in one line and it:

1. introduced or enabled a capability: sensing, signaling, memory, learning, planning, social behavior, language, symbols, tools, computation; or
2. is a widely argued precondition or amplifier of such a capability, such as energy, body plan, ecology or institutions; or
3. changed how intelligence is understood, measured or recreated.

Items with no direct, citable link to intelligence, such as pure geology, chronology or dispersal, are left out. Items whose `basis` is `hypothesis` or `debated` need a `source` for the interpretation.

### Working on the storyline

The storyline is the central line of the project, and the foundations and profiles grow to serve it. Read it top to bottom and let it show what is missing.

- **Add the fact first.** If a chapter needs something that isn't in `nature.yaml`, `history.yaml` or `algorithms.yaml`, add it there with a datable `start` (or `year`) and a `source`. Then reference it from the chapter by id. The validator rejects a chapter item whose id doesn't exist.
- **Keep it small.** A chapter holds a few key items, not every related one, so the whole file stays readable in one sitting. Leave a fact in the foundations when it has no one-line reason to be in the story.
- **Interpret only in the storyline.** Foundations stay neutral. The reason an item matters, and how sure we are of that link, goes in the item's `contribution`, `basis` and `source`.
- **Add a profile when a chapter leans on a contested subject.** A profile keeps the alternatives and open questions in one place, so the story doesn't present a hypothesis as settled fact.
- **Chapters are a reading order, not a ladder.** Evolution branches, and some abilities arose several times, so say so in the chapter instead of implying a straight line to humans.
- **Check before committing:** `pnpm --filter @emerge/atlas validate`.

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
