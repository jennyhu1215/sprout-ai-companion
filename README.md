<div align="center">

# Sprout
![Sprout](docs/screenshots/sprout_hero.png)

**Planning is the tool. Growth is the product.**

[Video Demo](https://youtu.be/Onk5vGvjQRE) | [Repository](https://github.com/jennyhu1215/sprout-ai-companion)

</div>

## Project Overview

Sprout is an AI growth companion for children ages 8-14 who need support with task initiation, time management, emotional regulation, and adapting plans.

Unlike a generic planner, Sprout does not immediately produce a checklist. It begins by listening, asks one thoughtful question at a time, identifies where support is needed, and turns the child's responsibilities into a balanced Today's Adventure.

When the child's energy or priorities change, Sprout revises the existing adventure rather than forcing them to start over. Completing an adventure earns a Care Gift that the child can share with Sprout. Meaningful moments are saved in the Memory Garden, and parents receive a privacy-conscious Growth Story focused on confidence, flexibility, and independence rather than private conversation transcripts.

## Inspiration

Sprout was inspired by my younger brother, who has ADHD. I wanted to build something that understands how hard starting can feel, especially when a child already knows what they need to do but feels stuck, tired, overwhelmed, or unsure where to begin.

The goal is not to make children more productive for productivity's sake. The goal is to help them feel capable, supported, and proud of the growth they are already practicing.

## The Problem

Many planning tools assume the user is ready for a list. For children who struggle with executive function, that can be the wrong starting point.

Sprout focuses on a different flow:

- Listen before planning.
- Ask one question at a time.
- Identify the hardest part of the day.
- Preserve the full day, not only the focus task.
- Revise plans when life changes.
- Turn completion into reflection, not just a score.

## How Sprout Works

1. The child opens Today's Adventure and tells Sprout what is on their mind.
2. Sprout asks a single supportive question instead of rushing into a checklist.
3. The AI planning coach creates a balanced adventure with manageable steps.
4. If the child needs to adjust, Sprout revises the existing adventure.
5. Completing the adventure earns one symbolic Care Gift.
6. The child brings that gift to Sprout and shares it intentionally.
7. The shared moment becomes a Growth Milestone in the Memory Garden.
8. The Parent page turns milestones into a respectful Growth Story.
## Product Experience

### Understand First

Sprout listens before it plans, asking one thoughtful question at a time.

![Sprout AI Guidance](docs/screenshots/ai_guidance.png)

### A Balanced Today's Adventure

Responsibilities become a manageable and adaptive daily adventure.

![Today's Adventure](docs/screenshots/todays_adventure.png)

### Every Step, Remembered

Meaningful progress becomes part of the child's Memory Garden.

![Memory Garden](docs/screenshots/memory_garden.png)
## Core Features

- AI-guided planning conversation
- One thoughtful question at a time
- Balanced Today's Adventure
- Adaptive plan revision
- Care Gifts and companion growth
- Memory Garden for meaningful milestones
- Privacy-conscious Parent Growth Story

### Technical Highlights

- OpenAI Responses API with structured outputs
- Server-side validation and retry handling for temporary AI request failures
- Duplicate-submit protection in the planning chat
- Separate browser-local persistence for daily planning and growth milestones
- Local demo reset route for repeatable presentations

## Product Philosophy

Sprout is built around a simple idea: planning should serve growth.

The product avoids treating children like productivity systems. Instead of points, streak pressure, or surveillance-style reporting, Sprout emphasizes:

- Starting small
- Naming what feels difficult
- Adapting without shame
- Practicing independence
- Reflecting on effort
- Sharing care as a symbol of self-care

The central loop is:

**Planning -> Action -> Care -> Reflection -> Growth**

## Tech Stack

- **Framework:** Next.js 16 App Router
- **UI:** React 19, TypeScript, Tailwind CSS 4
- **Backend:** Next.js Route Handler at `/api/chat`
- **AI:** OpenAI Responses API with structured outputs
- **State:** React Context, reducer state, and browser `localStorage`
- **Persistence:** Browser-local demo state for planning sessions and growth milestones
- **Assets:** Next.js Image component with local Sprout character assets in `public/`
- **Tooling:** ESLint, TypeScript, npm scripts


## Architecture

The app is organized around feature folders and App Router pages:

```text
app/
  api/chat/route.ts       OpenAI-backed planning coach API
  care/page.tsx           Care scene route
  demo-reset/page.tsx     Unlisted local demo reset route
  journal/page.tsx        Memory Garden route
  parent/page.tsx         Parent Growth Story route
  planning/page.tsx       Today's Adventure route

features/
  care/                   Sprout Care scene
  demo/                   Demo reset helper
  growth/                 Shared growth state, types, and milestone logic
  home/                   Home scene
  journal/                Memory Garden scene
  parent/                 Parent Growth Story scene
  planning/               Planning UI and daily planning persistence

prompts/
  systemPrompt.ts         Planning coach system prompt
```

The Growth Loop is shared through `GrowthProvider`, which is mounted in `app/layout.tsx`. Daily planning session data is persisted separately so a same-day adventure can survive refreshes while still supporting a demo reset.

## Getting Started

Clone the repository:

```bash
git clone https://github.com/jennyhu1215/sprout-ai-companion.git
cd sprout-ai-companion
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a local environment file such as `.env.local` and add:

```bash
OPENAI_API_KEY=your_openai_api_key
```

Do not commit secret values. The repository does not include an example environment file, and this README intentionally lists only the variable name required by the current source code.

## Running Locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful commands:

```bash
npm run lint
npm run build
npm run start
```

## Demo and Links

- Video demo: [https://youtu.be/Onk5vGvjQRE](https://youtu.be/Onk5vGvjQRE)
- Repository: [https://github.com/jennyhu1215/sprout-ai-companion](https://github.com/jennyhu1215/sprout-ai-companion)

### Screenshots

<!-- Add verified product screenshots here when available. -->

## Privacy and Safety

Sprout is designed to be supportive, not diagnostic. It does not diagnose, treat, or cure ADHD, anxiety, or any medical or mental health condition.

The Parent Growth Story does not display full child chat transcripts. Instead, it summarizes selected milestones and growth patterns such as flexibility, persistence, and independence. The current hackathon prototype does not yet include production authentication or separate parent access controls.

Sprout is not a replacement for parents, teachers, therapists, clinicians, or professional support. It is a demo of a child-centered planning and reflection experience.

## Future Development

Future iterations could include:

- Stronger personalization across days
- More nuanced growth reflections
- Parent-facing trend summaries
- Optional caregiver controls
- Safer onboarding for different ages
- Better accessibility and reduced-motion review
- Production-ready persistence and account handling

## Solo Builder and Acknowledgments

Sprout was built as a solo hackathon project.

I led the product concept, UX direction, prompt design, architecture, testing, and final decisions. OpenAI Codex was used as an AI engineering collaborator for implementation, debugging, and iteration.
