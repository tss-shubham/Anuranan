# Anuranan: Admin guide

This site has an admin page at **`/admin/`** (for example `https://your-site/admin/`).
Editors use it to add or change magazine editions and the contact/social settings. Nobody edits code.

How it works in one line: the admin page edits small files in the project's GitHub repository.
When a change is saved, the host rebuilds the site and it goes live in about a minute or two.

The PDFs are **not** stored here. They are uploaded to archive.org, and the site only needs the archive.org
identifier of each one.

---

## Part 1. One-time setup (done once, by whoever sets the site up)

### 1. Create the accounts, owned by the college
- A **GitHub** account using a shared magazine email (not a student's personal one).
- Add at least **two** people as administrators of the repository, so access survives graduation.

### 2. Prepare the project folder
1. Open the project folder. **Delete** these if present: `node_modules`, `dist`, and `public/editions`
   (the old PDF folder; GitHub rejects files over 100 MB).
2. Keep the rest of `public` (logos, `campus-*.jpg`, and the `covers` folder).
3. Open `public/admin/config.yml` and change the two lines marked CHANGE ME:
   ```
   repo: YOUR-GITHUB-USERNAME/YOUR-REPOSITORY
   branch: main
   ```

### 3. Try it on your own computer first
```
npm install
npm run dev
```
- Open the site at the address shown (normally `http://localhost:5173`).
- To try the admin page, use **Chrome or Edge** and open `http://localhost:5173/admin/index.html`.
  Choose **Work with Local Repository** and select the project folder. This needs the folder to be a Git
  repository (step 4 below creates that). Changes are written to local files only, nothing goes online.

### 4. Put the project on GitHub
Create an empty **public** repository on GitHub (free), then in the project folder run:
```
git init
git add .
git commit -m "Anuranan site"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```
(GitHub Desktop does the same thing with buttons, if you prefer.)

The repository is public, so anyone can read it. That is fine for a public magazine. Never put passwords or
private files in it.

### 5. Publish the site on a free host
Cloudflare Pages is one option (Netlify and others work the same way; check each host's current free plan).
On Cloudflare:
1. Dashboard → **Workers & Pages** → **Create application** → **Pages** → **Import from an existing Git repository**.
2. Choose your repository.
3. Build command: `npm run build`. Build output directory: `dist`.
4. **Save and Deploy.**

From now on, every saved change in the repository rebuilds the site automatically.
Dashboard wording changes from time to time; the three settings above are what matter.

### 6. Create the editors' login token
Each editor signs in to `/admin/` with a GitHub **personal access token**. It is a long password that works
only for this repository.

1. Each editor needs a GitHub account, and must be added to the repository with write access
   (Repository → Settings → Collaborators).
2. On GitHub: profile picture → **Settings** → **Developer settings** → **Personal access tokens** →
   **Fine-grained tokens** → **Generate new token**.
3. Repository access: **Only select repositories**, and choose the Anuranan repository.
4. Permissions: under Repository permissions, set **Contents** to **Read and write**.
5. Choose the longest expiry GitHub allows, and write the renewal date down. When a token expires, make a new one.
6. Copy the token (GitHub shows it only once).
7. Open `https://your-site/admin/`, choose to sign in with GitHub using a token, and paste it.

If sign-in fails, the likely cause is the token's permissions or the repository name in `config.yml`.

---

## Part 2. Adding a new issue (what editors do)

1. **Upload the PDF to archive.org** from the college account. Note the identifier: for
   `archive.org/details/anuranan-vol-7-issue-1`, it is `anuranan-vol-7-issue-1`.
   Wait until archive.org finishes processing it (this can take minutes to hours).
2. Open `https://your-site/admin/` and sign in.
3. Click **Magazine editions** → **New Edition**.
4. Fill in volume, issue, month, year, the cover image, the archive.org identifier, and optionally pages,
   theme and summary.
   - Name the cover file like `volume-7-issue-01-cover.png` before uploading.
   - Leave **PDF file name** empty unless one archive.org item holds several PDFs.
5. Click **Publish**. After a minute or two, the issue is live. Open it on the site and check that the reader
   shows the magazine.

To fix a mistake, open the edition in the admin page, change it, and publish again.
To change the email, address, ISSN or social links, use **Site settings**.

---

## Part 3. If something looks wrong

| Problem | What to check |
|---|---|
| New issue does not appear | Wait two minutes; then check the host's deployment status for a failed build. |
| The reader area is blank | The archive.org item may still be processing, or the identifier is wrong. Use the "Open on archive.org" link on the edition page to test it. |
| An edition is missing from the site | Its details may be incomplete. Volume, issue, month, year and archive.org identifier are all required. |
| Cannot sign in to `/admin/` | Token expired or lacks **Contents: Read and write**, or `repo:` in `config.yml` is wrong. |
| Made a mistake | GitHub keeps the full history of every change. Open the repository → History and restore the earlier version. |

## Part 4. Handover checklist
- [ ] GitHub account and archive.org account use a shared college email.
- [ ] Two or more administrators on the repository.
- [ ] Token renewal date written down.
- [ ] When someone leaves: remove them from the repository and ask them to delete their token.
- [ ] This guide stored somewhere the next team can find it.
