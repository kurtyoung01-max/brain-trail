# Brain Trail Content Pack Schema

Version: `1.0.0`

A Brain Trail content pack is a single JSON file importable via Settings → Import Content Pack.

---

## Top-Level Structure

```json
{
  "id": "unique-pack-id-v1",
  "title": "Pack Display Title",
  "category": "Philosophy",
  "version": "1.0.0",
  "description": "Short description of this pack.",
  "sourceAttribution": { ... },
  "lessons": [ ... ],
  "vocabulary": [ ... ],
  "flashcards": [ ... ]
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | ✅ | Unique. Use kebab-case + version. |
| `title` | string | ✅ | Shown in Library |
| `category` | TopicCategory | ✅ | See categories below |
| `version` | string | ✅ | Semver e.g. `1.0.0` |
| `description` | string | ✅ | 1–2 sentences |
| `sourceAttribution` | SourceAttribution | ✅ | See below |
| `lessons` | Lesson[] | ✅ | Can be empty array |
| `vocabulary` | VocabularyCard[] | ✅ | Can be empty array |
| `flashcards` | Flashcard[] | ✅ | Can be empty array |

---

## TopicCategory

Valid values:

```
"Fitness" | "Technology" | "History" | "Philosophy" |
"Organisation" | "Mental Health" | "Vocabulary" |
"General Knowledge" | "Te Araroa Prep" | "Human Behaviour"
```

---

## SourceAttribution

```json
{
  "title": "Source title or 'Original Content'",
  "author": "Author name or 'Brain Trail'",
  "type": "original",
  "url": "https://optional-source-url.com",
  "licence": "CC0 or MIT or public-domain",
  "notes": "Optional notes about the source."
}
```

| Field | Type | Values |
|---|---|---|
| `type` | string | `original` \| `public-domain` \| `open-licence` \| `user-imported` |

**Important:** Never include copyrighted book summaries or scraped content. Use only original writing, public domain sources, or open-licensed content with attribution.

---

## Lesson

```json
{
  "id": "unique-lesson-id",
  "title": "Lesson Title",
  "category": "Philosophy",
  "summary": "One sentence summary.",
  "estimatedMinutes": 5,
  "difficulty": "Beginner",
  "xpReward": 30,
  "tags": ["tag1", "tag2"],
  "youtubeUrl": "https://youtube.com/watch?v=...",
  "reflectionPrompt": "A question to think about.",
  "sourceAttribution": { ... },
  "cards": [ ... ],
  "quiz": { ... },
  "flashcards": [ ... ]
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | ✅ | Unique across all packs |
| `title` | string | ✅ | |
| `category` | TopicCategory | ✅ | |
| `summary` | string | ✅ | 1–2 sentences |
| `estimatedMinutes` | number | ✅ | 5, 7, or 10 |
| `difficulty` | string | ✅ | `Beginner` \| `Intermediate` \| `Advanced` |
| `xpReward` | number | ✅ | 20–50 recommended |
| `tags` | string[] | ✅ | Lowercase kebab-case |
| `youtubeUrl` | string | ❌ | Optional. Shown as Watch card. |
| `reflectionPrompt` | string | ✅ | Shown on reflection card |
| `sourceAttribution` | SourceAttribution | ✅ | |
| `cards` | LessonCard[] | ✅ | The interactive card deck |
| `quiz` | QuizQuestion | ✅ | Top-level quiz (for Review tab) |
| `flashcards` | Flashcard[] | ✅ | Entered into spaced repetition |

---

## LessonCard

Each card has a `type` that controls how it renders.

```json
{
  "id": "unique-card-id",
  "type": "hook",
  "title": "Card title",
  "body": "Card body text.",
  "icon": "💡",
  "visualSteps": [ ... ],
  "youtubeUrl": "...",
  "youtubeTitle": "Video title",
  "quiz": { ... },
  "flashcard": { ... },
  "reflectionPrompt": "...",
  "xpEarned": 30
}
```

### Card Types

| Type | Required fields | Description |
|---|---|---|
| `hook` | `title`, `body`, `icon` | Opening card. Big icon, bold statement. |
| `visual` | `title`, `visualSteps[]` | Step-by-step visual breakdown. |
| `steps` | `title`, `visualSteps[]` | How-to sequence. |
| `takeaway` | `title`, `body`, `icon` | Key insight card. |
| `youtube` | `youtubeUrl`, `youtubeTitle` | Video link card. Works offline with fallback. |
| `quiz` | `quiz` | Multiple choice question. |
| `flashcard` | `flashcard` | Flip card with front/back. |
| `reflection` | `reflectionPrompt` | Open-ended reflection prompt. |
| `completion` | `title`, `body`, `xpEarned` | Final card. Shows XP earned. |

### Recommended Card Order

```
hook → visual → steps (optional) → takeaway → youtube (optional) →
quiz → flashcard → reflection → completion
```

---

## VisualStep

Used in `visual` and `steps` cards:

```json
{
  "step": 1,
  "label": "Step label",
  "description": "Full explanation of this step.",
  "icon": "🎯"
}
```

---

## QuizQuestion

```json
{
  "id": "q-unique-id",
  "question": "The question text?",
  "options": [
    { "id": "a", "text": "Option A" },
    { "id": "b", "text": "Option B" },
    { "id": "c", "text": "Option C" },
    { "id": "d", "text": "Option D" }
  ],
  "correctOptionId": "b",
  "explanation": "Why B is correct.",
  "category": "Philosophy",
  "lessonId": "optional-lesson-id"
}
```

- Always include 4 options
- `correctOptionId` must match one of the option `id` values
- `explanation` is shown after answering — make it educational

---

## Flashcard

```json
{
  "id": "fc-unique-id",
  "front": "Question or term",
  "back": "Answer or definition",
  "category": "Philosophy",
  "tags": ["stoicism"],
  "lessonId": "optional-lesson-id"
}
```

- Keep `front` concise — it's the prompt
- `back` can be longer — it's the full answer
- Flashcards are entered into spaced repetition automatically

---

## VocabularyCard

```json
{
  "id": "v-unique-id",
  "word": "Laconic",
  "definition": "Using very few words.",
  "example": "His laconic reply was just: 'Fine.'",
  "memoryHook": "Laconia = Sparta. Spartans were famous for brief speech.",
  "difficulty": "Intermediate",
  "category": "Vocabulary",
  "tags": ["language", "communication"]
}
```

| Field | Required | Notes |
|---|---|---|
| `word` | ✅ | The vocabulary word |
| `definition` | ✅ | Clear, direct definition |
| `example` | ✅ | A real-world usage example |
| `memoryHook` | ✅ | Etymology or mental hook |
| `difficulty` | ✅ | `Beginner` \| `Intermediate` \| `Advanced` |

---

## Content Guidelines

### Writing style
- One idea per card
- Short sentences
- Visual learner friendly
- Step-by-step where possible
- No long essays on a single card

### Legal
- ✅ Original writing: always allowed
- ✅ Public domain: allowed with attribution
- ✅ Open-licensed (CC0, CC-BY): allowed with attribution and licence
- ❌ Copyrighted book summaries: not allowed
- ❌ Scraped website content: not allowed
- ❌ Paraphrased copyrighted works presented as original: not allowed

---

## Example

See `example-content-pack.json` for a complete, importable example (Te Araroa Trail Prep).

---

## Validation

Brain Trail validates imported packs and will show an error if:
- `id` is missing or not a string
- `title` is missing or not a string  
- `category` is missing or not a string
- `lessons` is missing or not an array

For best results, validate your JSON against this schema before importing.
