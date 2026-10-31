---
title: Intranet chat waits longer and skips corrupt local images
category: changed
severity: notice
introduced_in_pr: a18667ecfc, 7ba21939df
date: 2026-10-31
---

## What changed

Normal chat and prompt streams now wait 120 minutes without a parsed content chunk before timing out.
Explicit request timeouts still take priority.
Supported local images now pass strict decoding before dispatch; unreadable images become named file-failure notes.

## Why this matters to the user

Long silent reasoning no longer stops at the previous 30-minute default.
A corrupt attachment no longer makes the whole normal-chat provider request fail.
Strict decoding can reject damaged images that a tolerant viewer still displays.

## What the user should do

No action is required for the longer default timeout.
Replace rejected images with valid PNG, JPEG, WebP, or GIF files if the model needs their contents.
Stored attachments and conversation history remain unchanged.

## Notes for release manager

These are selected v2.1.9 fixes adapted to the intranet 2.0.9 branch, not a full version upgrade.
The shared 30-minute timeout, explicit overrides, and intranet network restrictions remain unchanged.
