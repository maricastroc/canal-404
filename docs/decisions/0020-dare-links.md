# 0020: Dare links (removed)

## Status

Removed on 2026-12-08, the same week it shipped (PRs #567, #570, #572 and #576, reverted together).

## What it was

Sharing a finished match created a "duel" link (`/dare/<id>`) judged by the board rules, with a generated preview image showing the mark to beat, a result block comparing the mark, a "send it back" share, and, in Ladeira Abaixo, the challenger's run raced as a ghost.

## Why it was removed

The owner judged that players would rarely copy a link and send it to someone, and that the button's purpose wasn't clear enough to justify the extra panel elements. Growth work moved elsewhere.

## What stays

- The `dares` table and its migration (`20261208000128_dares`). Production already has rows, and the channel never deletes stored data. Nothing reads or writes the table anymore.
- Links shared during that week now lead to the channel's 404 page.
