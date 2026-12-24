"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <div className="wrap">
      <h1>Something went wrong.</h1>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
