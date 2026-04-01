# MovieLens Recommender

A content-based movie recommender built with **React + Vite** (frontend) and **Python FastAPI** (backend), powered by the [MovieLens](https://grouplens.org/datasets/movielens/) dataset.

---

## Features

- Browse popular movies
- Filter by genre
- Search by title
- Content-based "Similar Movies" recommendations (TF-IDF + cosine similarity on genres & tags)

---

## Project Structure

```
p1-2026-MovieSuggestions/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app & routes
│   │   ├── data_loader.py   # Load & index MovieLens CSVs
│   │   ├── recommender.py   # Content-based engine
│   │   └── models.py        # Pydantic schemas
│   ├── data/                # Place MovieLens CSV files here
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/             # API client
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Home, MovieDetail, SearchPage
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

---

## Quick Start

### 1. Download the MovieLens dataset

Go to [https://grouplens.org/datasets/movielens/](https://grouplens.org/datasets/movielens/) and download **ml-latest-small**.

Unzip it and copy these files into `backend/data/`:

```
backend/data/
├── movies.csv
├── ratings.csv
└── tags.csv
```

### 2. Set up the backend

```bash
cd backend

# Create and activate a virtual environment
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the API server
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

### 3. Set up the frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file and adjust if needed
cp .env.example .env

# Start the dev server
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## API Reference

| Method | Endpoint               | Description                                    |
|--------|------------------------|------------------------------------------------|
| GET    | `/health`              | Health check                                   |
| GET    | `/popular?limit=20`    | Most-rated movies                              |
| GET    | `/genres`              | All distinct genres                            |
| GET    | `/movies`              | Paginated list (optional `genre`, `skip`, `limit`) |
| GET    | `/movies/search?q=`    | Title search                                   |
| GET    | `/movies/{id}`         | Movie details (title, genres, tags, rating count) |
| GET    | `/movies/{id}/similar` | Top similar movies (content-based)             |

---

## How Recommendations Work

1. Each movie is represented as a text document combining its **genres** and **user tags**.
2. A **TF-IDF** matrix is built at startup from all movie documents.
3. For a given movie, **cosine similarity** ranks all other movies — the top-k are returned as recommendations.

---

## Optional Enhancements

- **Movie posters**: integrate the [TMDB API](https://www.themoviedb.org/documentation/api) using each movie's title/year to fetch poster images.
- **User ratings**: add user accounts and persist ratings to personalize recommendations.
- **Larger dataset**: switch to `ml-latest` (33M ratings) for a broader tag genome and better recommendations.
