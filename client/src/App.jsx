import { useEffect, useRef, useState } from "react";

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);   // which option was clicked
  const [result, setResult] = useState(null);   // { correct, correctIndex } from server
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const locked = useRef(false);                 // makes sure each question counts only once

  const loadQuestions = async () => {
    try {
      setError("");
      setLoading(true);
      const res = await fetch("/api/questions");
      if (!res.ok) throw new Error("Could not load questions");
      setQuestions(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadQuestions(); }, []);

  const choose = async (i) => {
    if (locked.current) return;
    locked.current = true;
    setPicked(i);
    try {
      const res = await fetch("/api/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: questions[index].id, choice: i }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setResult(data);
      if (data.correct) setScore((s) => s + 1);
    } catch (e) {
      setError(e.message);
      setPicked(null);
      locked.current = false;
    }
  };

  const next = () => {
    if (index === questions.length - 1) {
      setDone(true);
    } else {
      setIndex(index + 1);
      setPicked(null);
      setResult(null);
      locked.current = false;
    }
  };

  const restart = () => {
    setIndex(0); setScore(0); setPicked(null); setResult(null); setDone(false);
    locked.current = false;
  };

  if (loading) return <main className="app"><p>Loading quiz…</p></main>;
  if (error && questions.length === 0) {
    return (
      <main className="app">
        <p className="error">{error}</p>
        <button className="primary" onClick={loadQuestions}>Try again</button>
      </main>
    );
  }

  if (done) {
    return (
      <main className="app">
        <section className="card">
          <p className="muted">Quiz finished</p>
          <h1>Your final score</h1>
          <p className="score">{score} / {questions.length}</p>
          <p>{score === questions.length ? "Perfect score!" : `You answered ${score} of ${questions.length} correctly.`}</p>
          <button className="primary" onClick={restart}>Try again</button>
        </section>
      </main>
    );
  }

  const q = questions[index];
  const last = index === questions.length - 1;

  return (
    <main className="app">
      <section className="card">
        <p className="muted">Question {index + 1} of {questions.length}</p>
        <h1>{q.question}</h1>

        <div className="options">
          {q.options.map((text, i) => {
            let cls = "opt";
            if (result && i === result.correctIndex) cls += " correct";
            else if (result && i === picked && !result.correct) cls += " wrong";
            return (
              <button key={i} className={cls} disabled={picked !== null} onClick={() => choose(i)}>
                {text}
              </button>
            );
          })}
        </div>

        <p className={`feedback ${result ? (result.correct ? "ok" : "bad") : ""}`} aria-live="polite">
          {result && (result.correct
            ? "Correct!"
            : `Incorrect. The right answer is “${q.options[result.correctIndex]}”.`)}
        </p>
        {error && <p className="error">{error}</p>}

        {result && (
          <button className="primary" onClick={next}>
            {last ? "See my score" : "Next question"}
          </button>
        )}
      </section>
    </main>
  );
}
