# Neon Pulse

Next.js (App Router) + MongoDB Atlas, ready for GitHub and Vercel.

## 1. MongoDB Atlas
1. Create an account and a Free cluster. Pick a region near your Vercel function region.
2. Database Access: add a database user with a long password and "Read and write to any database".
3. Network Access: add `0.0.0.0/0`. Vercel uses changing IP addresses, so your database password is the main protection.
4. Connect > Drivers: copy the connection string and put your password in it.
   If the password has symbols such as `@ # / :`, URL-encode them.

## 2. GitHub
Unzip, then upload the **contents** of the `neon-blog` folder (`package.json` must be at the top):

    cd neon-blog
    git init
    git add .
    git commit -m "Neon blog"
    git branch -M main
    git remote add origin https://github.com/YOUR-NAME/neon-blog.git
    git push -u origin main

Never commit a `.env` file.

## 3. Vercel
1. Add New > Project, import the repository. Framework: Next.js.
2. Add these Environment Variables before deploying:

| Name | Value |
| --- | --- |
| MONGODB_URI | your Atlas connection string |
| MONGODB_DB | neonblog |
| ADMIN_EMAIL | your email |
| ADMIN_PASSWORD | 12+ characters, not used anywhere else |
| SESSION_SECRET | 32+ random characters |
| SITE_URL | https://your-project.vercel.app |
| SITE_TZ | optional, default Asia/Dhaka |

3. Deploy. Open `/api/health` (expect `{"database":"ok"}`), then `/admin`.
4. If you change a variable later, redeploy.

Vercel's free Hobby plan is for personal, non-commercial use only.

## Run on your computer (Node 22)
    cp .env.example .env.local   # then fill it in
    npm install
    npm run dev

After the first `npm install`, commit `package-lock.json` so every deploy uses the same versions.

## Included
Posts with drafts, scheduling, version history, trash and old-URL redirects; Markdown editor with preview;
tags; search; table of contents; progress bar; code copy; likes; saved posts; share; moderated comments;
newsletter sign-up; SEO tags, structured data, sitemap, RSS; dark and light themes; motion switch.

## Not included yet
Reader accounts, several authors, image uploads (paste an https image address), sending newsletters
(add email confirmation and unsubscribe before you send any), analytics beyond view counts.

## Home page
- **Featured entry** is your newest published post; older ones fill "Latest Entries".
- **Cover images:** posts without one get a default picture from `public/covers/`.
- **Life & Tech / Reflections** menu items list posts tagged `life-tech` or `reflections`.
- **Habit Tracker** (`/habits`): sign in and save water, focus, steps and vibe for the day.
  The streak counts days logged in a row. These numbers are visible to every visitor.

## Change the look
Site name: `lib/config.js`. Colours: the top of `app/globals.css`.

## Troubleshooting
- `/api/health` says unreachable: check the connection string, the password and Network Access.
- Login refused with a setup message: ADMIN_PASSWORD is missing or shorter than 12 characters.
