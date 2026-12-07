# TextTrio

A lightweight, CPU-only full-stack web application for everyday writing analysis. It runs smoothly on a standard laptop with **no GPU required** and combines three NLP tools in one modern interface:

1. **Grammar Checker** — Spelling, grammar, and punctuation checks with inline highlights and one-click fixes.
2. **Text Summarizer** — Extractive summarization into Short, Medium, or Long summaries with compression statistics.
3. **Text Similarity Checker** — Side-by-side document comparison using TF-IDF cosine similarity, Jaccard similarity, a visual gauge, and shared keywords.

---

## Features

- **Home Overview Page:** Introduces all three NLP modules with direct launch buttons and live backend connection status.
- **Grammar Tab:**
  - Large editor with live word and character counter (`50,000` character limit).
  - Color-coded inline error highlights in the text.
  - Issue inspector showing error type, explanation, and selectable replacement suggestions.
  - Individual **Apply fix** button per issue, **Fix All** button, **Ignore**, and **Copy** buttons.
- **Summarizer Tab:**
  - **Short / Medium / Long** summary length selector.
  - Extractive summary output with **Copy** button.
  - Original word count, summary word count, compression ratio, and reduction percentage cards.
- **Similarity Tab:**
  - Side-by-side **Text 1** and **Text 2** editors with **Swap** and **Clear** controls.
  - Animated SVG **circular percentage gauge** and verdict badge (`Very Similar`, `Somewhat Similar`, `Different`).
  - TF-IDF cosine and Jaccard score bars plus **common words** displayed as chips.
- **Polished UX & Accessibility:**
  - **Dark / Light mode** toggle (persisted in `localStorage`).
  - Loading spinners during API requests and inviting empty states with a **"Load sample text"** button in every tab.
  - Friendly error banners for blank input, text exceeding `50,000` characters, or an unreachable backend server (with **Retry**).
  - Responsive mobile-friendly layout.

---

## Tech Stack

### Backend (`/backend`)
- **Framework:** Python, FastAPI, Uvicorn, Pydantic / Pydantic Settings
- **NLP Libraries:**
  - `language_tool_python` (grammar, spelling, and style checking; uses local Java server when Java 17+ is available or automatically falls back to LanguageTool v2 HTTP API / offline `symspellpy`)
  - `sumy` + `nltk` (TextRank extractive summarization)
  - `scikit-learn` + `numpy` (TF-IDF vectorization & cosine similarity)
- **Testing:** `pytest`, `httpx`

### Frontend (`/frontend`)
- **Framework:** React 18, Vite 7
- **Styling & Icons:** Tailwind CSS 3 (`darkMode: 'class'`), `lucide-react`

---

## Folder Structure

```text
nlp grammar checking website/
├── README.md
├── backend/
│   ├── pyproject.toml
│   ├── requirements.txt
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── main.py
│   │   ├── routers/
│   │   │   ├── grammar.py
│   │   │   ├── similarity.py
│   │   │   └── summarize.py
│   │   ├── schemas/
│   │   │   ├── grammar.py
│   │   │   ├── similarity.py
│   │   │   └── summarize.py
│   │   └── services/
│   │       ├── grammar_service.py
│   │       ├── nlp_resources.py
│   │       ├── similarity_service.py
│   │       └── summarize_service.py
│   └── tests/
│       ├── test_grammar.py
│       ├── test_similarity.py
│       └── test_summarize.py
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   └── client.js
        ├── utils/
        │   └── textHelpers.js
        └── components/
            ├── common/
            │   ├── CopyButton.jsx
            │   ├── ErrorBanner.jsx
            │   ├── LoadingCard.jsx
            │   └── StatBadge.jsx
            ├── GrammarChecker/
            │   └── GrammarChecker.jsx
            ├── Home/
            │   └── HomePage.jsx
            ├── Layout/
            │   └── Header.jsx
            ├── TextSimilarity/
            │   └── TextSimilarity.jsx
            └── TextSummarizer/
                └── TextSummarizer.jsx
```

---

## Step-by-Step Setup Instructions (Windows)

### Prerequisites
- **Python 3.10+** installed and on `PATH`
- **Node.js 18+** and **npm** installed
- *(Optional)* **Java 17+** if you want `language_tool_python` to run a local Java LanguageTool server offline. If an older Java version (such as Java 8) is installed, the backend automatically uses the LanguageTool v2 remote API with an offline `symspellpy` fallback.

### 1. Backend Setup (`/backend`)

Open PowerShell in the project root folder:

```powershell
cd backend

# Create and activate a virtual environment
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Install Python dependencies
pip install -r requirements.txt

# Start the FastAPI server on http://localhost:8000
uvicorn app.main:app --reload --port 8000
```

> **Note:** On first startup, the backend automatically downloads required NLTK datasets (`punkt_tab`, `averaged_perceptron_tagger_eng`, `stopwords`) into `backend/.nltk_data`.

Interactive Swagger API docs are available at: `http://127.0.0.1:8000/docs`

To run the backend test suite:

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend Setup (`/frontend`)

Open a **second** PowerShell terminal in the project root folder:

```powershell
cd frontend

# Install npm dependencies
npm install

# Start the Vite development server on http://localhost:5173
npm run dev -- --port 5173
```

Open `http://localhost:5173` in your browser. By default, [client.js](frontend/src/api/client.js) connects to `http://localhost:8000/api` (overrideable with `VITE_API_URL`).

To build the production frontend bundle:

```powershell
cd frontend
npm run build
```

---

## API Endpoint Details

All endpoints validate inputs (`422 Unprocessable Entity` is returned for blank whitespace strings, missing fields, invalid enum values, or texts over `50,000` characters).

### 1. Health Check
- **Method & Path:** `GET /api/health`
- **Response (`200 OK`):**
```json
{
  "status": "ok",
  "app": "TextTrio API",
  "version": "1.0.0",
  "compute": "cpu-only"
}
```

### 2. Grammar Checker
- **Method & Path:** `POST /api/grammar`
- **Request Body:**
```json
{
  "text": "Teh quick fox saw a elephant."
}
```
- **Response (`200 OK`):**
```json
{
  "issues": [
    {
      "message": "Possible spelling mistake found.",
      "error_type": "misspelling",
      "offset": 0,
      "length": 3,
      "suggestions": ["The", "Ten", "Tea", "Tech", "Ted"]
    },
    {
      "message": "Use “an” instead of ‘a’ if the following word starts with a vowel sound, e.g. ‘an article’, ‘an hour’.",
      "error_type": "misspelling",
      "offset": 18,
      "length": 1,
      "suggestions": ["an"]
    }
  ],
  "corrected_text": "The quick fox saw an elephant.",
  "issue_count": 2,
  "engine": "language_tool_python (remote)"
}
```

### 3. Text Summarizer
- **Method & Path:** `POST /api/summarize`
- **Request Body:**
  - `length`: `"short"` | `"medium"` | `"long"` (default `"medium"`)
```json
{
  "text": "Natural language processing helps computers analyze human language. ...",
  "length": "short"
}
```
- **Response (`200 OK`):**
```json
{
  "summary": "Running these algorithms on a standard laptop CPU requires no GPU hardware.",
  "length": "short",
  "original_word_count": 61,
  "summary_word_count": 22,
  "compression_ratio": 0.361,
  "reduction_percentage": 63.9
}
```

### 4. Text Similarity Checker
- **Method & Path:** `POST /api/similarity`
- **Request Body:**
```json
{
  "text1": "Laptop CPU NLP runs fast locally without GPU.",
  "text2": "Local NLP runs quickly on a laptop CPU without any GPU."
}
```
- **Response (`200 OK`):**
```json
{
  "tfidf_cosine_similarity": 0.6547,
  "jaccard_similarity": 0.6,
  "overall_similarity_percentage": 63.28,
  "verdict": "Somewhat Similar",
  "common_words": ["cpu", "gpu", "laptop", "nlp", "runs", "without"]
}
```
- **Verdict Thresholds:**
  - `>= 70%` → `Very Similar`
  - `>= 30%` and `< 70%` → `Somewhat Similar`
  - `< 30%` → `Different`

---

## How Each NLP Technique Works (In Simple Words)

### 1. LanguageTool Rule-Based Grammar Checking
Think of **LanguageTool** as a massive digital proofreader equipped with thousands of carefully written pattern rules plus a spellchecking dictionary. It reads your sentence word by word, identifies each word's role (noun, verb, article, punctuation), and checks against known grammar rules—like making sure *"a"* becomes *"an"* before vowel sounds, *"he go"* becomes *"he goes"*, and typos like *"recieved"* are flagged with their exact position (`offset` and `length`) and suggested replacements.

### 2. TextRank Extractive Summarization
**TextRank** works like Google's classic PageRank algorithm, except for sentences instead of web pages. First, it splits your article into sentences and measures how strongly each sentence relates to every other sentence based on shared important words. Sentences that connect to many other central sentences get higher "votes" (importance scores). Finally, it picks the top-scoring sentences and places them back in their original order—giving you a faithful summary using the author's exact wording without needing a heavy AI model or GPU.

### 3. TF-IDF (Term Frequency–Inverse Document Frequency)
**TF-IDF** is a smart way to turn text into numbers while figuring out which words actually matter. If a word appears often in a document (**Term Frequency**), it gets a higher weight. However, very common filler words like *"the"*, *"is"*, or *"and"* appear everywhere and carry little meaning (**Inverse Document Frequency**), so they are ignored or down-weighted. In our pairwise comparison (`use_idf=False`), TF-IDF turns each document into a weighted vector of its meaningful words so we can compare their topics cleanly.

### 4. Cosine Similarity
Once two texts are turned into TF-IDF word-weight vectors, imagine each text as an arrow pointing in a multi-dimensional direction. **Cosine Similarity** measures the angle between those two arrows:
- If both texts talk about the exact same words in similar proportions, the angle is `0°` and the cosine score is **`1.0` (100%)**.
- If they share no meaningful words at all, the arrows are perpendicular (`90°`) and the score is **`0.0` (0%)**.
Because it measures direction rather than document length, a short paragraph and a longer paragraph covering the same topic can still score high.

### 5. Jaccard Similarity
**Jaccard Similarity** is the simplest and most intuitive overlap check: it strips away repeated words and filler stopwords, then divides the number of **shared unique words** by the **total unique words** across both texts (`overlap / union`). For example, if Text 1 and Text 2 together have 10 unique content words and 5 of them appear in both, the Jaccard similarity is `5 / 10 = 0.5` (`50%`).

---

## Sample Test Inputs (3 Per Module)

### Grammar Checker — 3 Sample Inputs

1. **Spelling, Articles & Subject-Verb Agreement:**
   > `Teh team recieved a update about the the project yesterday. He go to the office early to finish the report, and i think your welcome to review it.`
2. **Commonly Confused Words & Mechanics:**
   > `There going to the store because its raining outside , and they should of brought there umbrellas alot earlier.`
3. **Clean Sentence (Verify Zero-Error State):**
   > `The engineering team reviewed the final report carefully before publishing it on Friday.`

---

### Text Summarizer — 3 Sample Inputs

1. **Technology / CPU NLP Article (try Short vs. Medium vs. Long):**
   > `Natural language processing (NLP) has become essential for modern software applications, enabling machines to analyze, condense, and compare human text at scale. While large cloud models often rely on expensive GPUs, lightweight statistical and graph-based methods run effortlessly on a standard laptop CPU. Extractive summarization techniques such as TextRank construct a similarity graph across sentences and rank each sentence by centrality. Using sumy TextRank, systems select representative sentences while preserving factual wording from the source document. These CPU-friendly approaches execute quickly and consume minimal memory. As a result, writers, students, and analysts can distill long articles into concise briefs without specialized hardware.`
2. **Remote Work & Productivity Brief:**
   > `Remote work has transformed how software teams collaborate across different time zones. Clear written documentation reduces the need for constant status meetings and helps new teammates onboard faster. Async communication tools allow engineers to protect deep focus hours for complex problem solving. However, teams still benefit from scheduled video check-ins to build trust and resolve ambiguous design questions quickly. Organizations that balance written clarity with intentional live collaboration consistently report higher employee satisfaction and stronger project delivery.`
3. **Renewable Energy & Battery Storage:**
   > `Solar and wind power have grown rapidly over the past decade as panel and turbine manufacturing costs declined sharply. Because sunlight and wind fluctuate throughout the day, grid operators rely on utility-scale battery storage to smooth out supply and demand. Lithium-iron-phosphate batteries have emerged as a leading option for stationary storage due to their long cycle life and thermal stability. Improved grid transmission lines also allow surplus clean energy generated in sunny or windy regions to reach major cities. Together, cheaper generation, smarter grids, and reliable storage accelerate the transition toward low-carbon electricity.`

---

### Text Similarity Checker — 3 Sample Pairs

1. **Paraphrased Pair (Expected: Somewhat Similar / Very Similar):**
   - **Text 1:** `Running natural language processing tools locally on a standard laptop CPU keeps privacy high and infrastructure costs low. Extractive algorithms like TextRank and TF-IDF cosine similarity deliver fast results without needing a dedicated GPU.`
   - **Text 2:** `Local NLP pipelines on a regular laptop CPU preserve user privacy while keeping costs minimal. Graph-based TextRank and TF-IDF similarity compute accurate results quickly without any GPU hardware.`
2. **Near-Duplicate Pair (Expected: Very Similar):**
   - **Text 1:** `FastAPI provides automatic request validation using Pydantic schemas and serves interactive documentation out of the box.`
   - **Text 2:** `FastAPI provides automatic request validation with Pydantic schemas and serves interactive API documentation out of the box.`
3. **Unrelated Topics Pair (Expected: Different):**
   - **Text 1:** `Quantum computing uses qubits that can exist in superposition to solve specific mathematical problems faster than classical computers.`
   - **Text 2:** `Sourdough bread baking depends on wild yeast fermentation, hydration balance, and steam during the first twenty minutes in the oven.`
