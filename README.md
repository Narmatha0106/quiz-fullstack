# Three-Question Quiz (Full Stack)

React (Vite) + Express. No database needed.
The server holds the question array and checks each answer; the React app shows one question at a time and the final score out of 3.

## Run locally
Terminal 1 (backend):
    cd server
    npm install
    npm run dev          # http://localhost:5000

Terminal 2 (frontend):
    cd client
    npm install
    npm run dev          # http://localhost:5173

## Questions
Edit `server/questions.js`. Each item: { id, question, options: [...], answer: <index of correct option, starting at 0> }.

## API
| Method | Route          | Purpose                                            |
|--------|----------------|----------------------------------------------------|
| GET    | /api/questions | Questions and options (correct answer NOT included) |
| POST   | /api/answer    | Body {id, choice} -> {correct, correctIndex}        |
