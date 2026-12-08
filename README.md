# AI Engineering Assignments

Assignments and project implementations for the AI Engineering course (L&D Programme), arranged by week.

**Student:** Anisha Singhal ([@anisha-singhal](https://github.com/anisha-singhal))

## Progress

| Week | Topic | Assignment | Folder | Status |
|------|-------|------------|--------|--------|
| 1 | _TBA_ | _TBA_ | [`week-01/`](./week-01) | Not started |

## Layout

Each week has its own folder. Each assignment inside it has its own subfolder with a `README.md` that says what it does and how to run it.

```
ai-engineering-assignments/
├── week-01/
│   └── <assignment-name>/
│       ├── README.md
│       ├── requirements.txt
│       └── ...
├── week-02/
└── ...
```

## Running an assignment

```bash
cd week-NN/<assignment-name>
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

API keys go in a local `.env` file, which is never committed. Each assignment includes a `.env.example` showing the keys it needs.
