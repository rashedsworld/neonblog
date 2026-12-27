'use client';
export default function ErrorPage({ reset }) {
  return (
    <>
      <h1>Something went wrong</h1>
      <p>Please try again. Site owner: open /api/health and check the Vercel logs.</p>
      <button onClick={reset}>Try again</button>
    </>
  );
}
