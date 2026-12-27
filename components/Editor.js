'use client';
import { startTransition, useActionState, useState } from 'react';
import { savePost } from '@/app/actions';
import { renderMarkdown } from '@/lib/markdown';

export function Editor({ post }) {
  const [state, action, pending] = useActionState(savePost, null);
  // Every field is controlled so a failed save never clears your writing.
  const [values, setValues] = useState(post);
  const [preview, setPreview] = useState(false);
  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        // Submitting by hand stops React from resetting the fields after a failed save.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="id" value={post.id} />
      <label>Title<input {...bind('title')} required maxLength={150} /></label>
      <label>URL slug (blank = from title)<input {...bind('slug')} maxLength={80} /></label>
      <label>Summary<textarea {...bind('excerpt')} rows={2} maxLength={300} /></label>
      <label>Body (Markdown)<textarea {...bind('body')} rows={18} required /></label>
      <button type="button" className="ghost" onClick={() => setPreview(!preview)}>{preview ? 'Hide preview' : 'Show preview'}</button>
      {preview && <div className="card prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(values.body).html }} />}
      <label>Tags (comma separated)<input {...bind('tags')} /></label>
      <label>Cover image address (https://)<input {...bind('cover')} type="url" /></label>
      <label>Cover description (alt text)<input {...bind('coverAlt')} maxLength={200} /></label>
      <label>SEO title<input {...bind('seoTitle')} maxLength={70} /></label>
      <label>SEO description<textarea {...bind('seoDescription')} rows={2} maxLength={160} /></label>
      <label>Status
        <select {...bind('status')}><option value="draft">Draft</option><option value="published">Published</option></select>
      </label>
      <label>Publish date in UTC (a future date schedules the post)<input type="datetime-local" {...bind('publishedAt')} /></label>
      <button disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>
      <p role="alert" className="error">{state?.error}</p>
    </form>
  );
}
