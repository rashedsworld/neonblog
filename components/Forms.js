'use client';
import { useActionState } from 'react';
import { addComment, login, subscribe } from '@/app/actions';

function Status({ state }) {
  return <p role="status" className={state?.error ? 'error' : 'ok'}>{state?.error || state?.message || ''}</p>;
}
const Trap = () => <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />;

export function SubscribeForm() {
  const [state, action, pending] = useActionState(subscribe, null);
  return (
    <form action={action}>
      <div className="row">
        <input type="email" name="email" required placeholder="you@example.com" aria-label="Email address" />
        <button disabled={pending}>Subscribe</button>
      </div>
      <Trap />
      <Status state={state} />
    </form>
  );
}

export function CommentForm({ slug, parentId = '' }) {
  const [state, action, pending] = useActionState(addComment, null);
  return (
    <form action={action} className="stack">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="parentId" value={parentId} />
      <label>Name<input name="name" required maxLength={60} /></label>
      <label>Comment<textarea name="body" required maxLength={2000} rows={4} /></label>
      <Trap />
      <button disabled={pending}>Send</button>
      <Status state={state} />
    </form>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="stack card">
      <label>Email<input type="email" name="email" required autoComplete="username" /></label>
      <label>Password<input type="password" name="password" required autoComplete="current-password" /></label>
      <button disabled={pending}>Sign in</button>
      <Status state={state} />
    </form>
  );
}
