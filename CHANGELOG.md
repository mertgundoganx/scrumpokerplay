# Changelog

What changed for the people who use the site and for those who run their own instance. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org)
as far as it fits an application: a major version marks a large step or changes what an instance needs to run.

## [Unreleased]

## [1.0.1] - 2027-01-01

The same site as 1.0.0, and the first release with a Docker image: the build of the 1.0.0 image failed.

### For your own instance

- The image is built without emulation, for linux/amd64 and linux/arm64.
- A smaller Docker image: an image library that nothing used at runtime is no longer in it.

## [1.0.0] - 2027-01-01

Real-time planning poker in the browser, free and open source, without accounts, ads or tracking cookies.

### The room

- **A room from just a name**: type yours and share the link. A demo round can be played on the home page, and
  `/new?name=Sprint+42&deck=fibonacci` opens the form filled in.
- **Decks**: Scrum, Fibonacci, T-shirt sizes, powers of 2, or your own cards.
- **Voting**: cards stay hidden until the reveal, which shows consensus, a suggested estimate and the spread. A second
  vote says whether the team came closer. Anonymous voting and auto-reveal are options.
- **Story queue**: paste a list or import a CSV from Jira, Linear or a spreadsheet. Anyone can play a card on a waiting
  story before the meeting; stories everyone agrees on are recorded in one step.
- **Results**: correct an estimate, estimate a story again, export as CSV or Markdown, share a summary or an image. The
  statistics show the most debated stories, the typical time per story and the sprints the work will take.
- **Start a new session** in the same room, with its people, settings and waiting stories.
- **Kept rooms**: the same link every sprint, and an owner link that opens the room as host on any device.
- **Host controls**: remove people, hand over the host role, run the round alone, close the room to newcomers.
- **Presentation view**, a shared timer, chat, emoji reactions, nudges and reference stories for every card.
- **Some fun**: snowballs, paper planes and confetti to throw at a teammate, reveals with suspense, four table themes
  and five card backs. The host can turn the throwing and the effects off.

### Around it

- **Seven languages**: English, Türkçe, Deutsch, Français, Italiano, العربية (right to left) and 中文.
- **Tools**: printable cards for any deck, a sprint velocity calculator, a sprint capacity calculator and a guide for
  Jira issues.
- Light and dark theme, keyboard shortcuts, screen reader support, and installable as an app.

### For your own instance

- **A Docker image for every release** on GitHub Container Registry (`ghcr.io/mertgundoganx/scrumpokerplay`, for
  linux/amd64 and linux/arm64, with a build provenance attestation), and a `docker-compose.yml` that runs it with Redis.
- Needs `ROOM_TOKEN_SECRET` and HTTPS; Redis is optional and keeps the rooms through a restart. Building from the source
  needs Node.js 26 or later.

[Unreleased]: https://github.com/mertgundoganx/scrumpokerplay/compare/v1.0.1...master
[1.0.1]: https://github.com/mertgundoganx/scrumpokerplay/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/mertgundoganx/scrumpokerplay/releases/tag/v1.0.0
