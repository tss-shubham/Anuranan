# Anuranan: Admin guide

The site has two admin pages:

| Page | Address | Use it to |
|---|---|---|
| **Publisher** | `https://your-site/admin/` | Publish a new issue. One page does everything. |
| **Editor** | `https://your-site/admin/cms/` | Fix an old issue's text, replace a cover, change the email, address, ISSN or social links. |

Nobody edits code.

**How publishing works.** The editor picks the magazine PDF and fills in volume, issue, month and year.
The page reads the PDF, makes the cover from page 1, counts the pages, uploads the PDF to archive.org,
and saves the new issue to GitHub. The host rebuilds the site and the issue goes live in a minute or two.

PDFs are stored on archive.org, never in this project.

---

## Part 1. One-time setup (by whoever sets the site up)

### 1. Accounts, owned by the college
- A **GitHub** account on a shared magazine email (not a student's personal one).
- An **archive.org** account on the same shared email.
- Add at least **two** people as administrators of the GitHub repository, so access survives graduation.

### 2. Prepare the project folder
1. Delete `node_modules`, `dist` and `public/editions` if present.
2. Open `public/admin/cms/config.yml` and change the two lines marked CHANGE ME:
   ```
   repo: YOUR-GITHUB-USERNAME/YOUR-REPOSITORY
   branch: main
   ```
   **The publisher page reads the repository name from this same file**, so it must be correct.
3. The eight issues in `src/content/editions` are **test data** pointing at test archive.org items.
   Replace them with the real ones (publish them again from `/admin/`, or edit them in `/admin/cms/`).

### 3. Try it on your computer
```
npm install
npm run dev
```
Open `http://localhost:5173`. The publisher page is at `http://localhost:5173/admin/`
and the editor page at `http://localhost:5173/admin/cms/`.

You can look at the publisher without any accounts (the sign-in will simply not succeed). To try the **editor**
without GitHub, use Chrome or Edge, run `git init`, `git add .` and `git commit -m first` once, open
`/admin/cms/`, choose **Work with Local Repository** and select the project folder.

### 4. Put the project on GitHub
Create an empty public repository (free), then in the project folder:
```
git init
git add .
git commit -m "Anuranan site"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```
The repository is public. Never put passwords in it.

### 5. Publish the site on a free host
Cloudflare Pages: Dashboard → **Workers & Pages** → **Create application** → **Pages** →
**Import an existing Git repository**. Build command `npm run build`, output directory `dist`.
Every saved change in the repository then rebuilds the site automatically.

### 6. Create the two sign-in credentials
The publisher page needs both. They are kept only in the open browser tab and erased when the tab closes
or the editor presses **Sign out**.

**A. GitHub token** (lets the page save the issue)
1. The editor needs a GitHub account with write access (Repository → Settings → Collaborators).
2. GitHub → profile picture → **Settings** → **Developer settings** → **Personal access tokens** →
   **Fine-grained tokens** → **Generate new token**.
3. Repository access: **Only select repositories** → the Anuranan repository.
4. Repository permissions: **Contents → Read and write**.
5. Use the longest expiry allowed and write the renewal date down.
6. Copy the token (shown once).

**B. archive.org keys** (lets the page upload the PDF)
1. Sign in to archive.org with the college account.
2. Open `https://archive.org/account/s3.php`.
3. Copy the **access key** and the **secret key**.

Treat these like passwords. Anyone holding them can upload as the college account.
The page cannot check the two archive.org keys until the first upload, so a wrong key shows up then.

(The editor page at `/admin/cms/` signs in with the same GitHub token: choose **Sign In Using Access Token**.)

The `/admin/` address itself is public and hidden from search engines, but it can do nothing without the token
and keys.

### 7. Check it works from the real address (do this once after deploying)
Open the deployed `/admin/`, sign in, and publish one test issue with a small PDF.
Then confirm that (a) the item appears on archive.org and (b) the issue appears on the site.
This is the one step that could not be tested ahead of time against the real archive.org and GitHub.
Delete the test issue afterwards (see Part 3).

---

## Part 2. Publishing a new issue (what editors do)

1. Open `https://your-site/admin/`.
2. **Sign in**: paste the GitHub token and the two archive.org keys.
3. **Choose the PDF**. The cover and page count appear. If page 1 is not a good cover, press
   **Use a different cover image** and pick a PNG or JPG.
4. **Edition details**: check volume, issue, month and year (they are suggested for you).
   Theme and summary are optional.
5. Press **Publish edition**. Keep the tab open until it says **Published.**
   A progress bar shows the upload. Cancel is available while it uploads.
6. Wait. archive.org needs a few minutes (sometimes hours) to prepare the online reader.
   Until then the reader area on the new issue can be blank; the "Open on archive.org" link still works.

If something fails, the page says plainly what happened and whether anything was published.
If the PDF reached archive.org but the save to GitHub failed, press **Retry**: it does not upload the PDF again.
If the upload itself failed or was cancelled, nothing was published; a new try sends the PDF from the beginning
(an interrupted upload cannot be resumed).

### Replacing an issue that is already on the site
This is how the eight test issues are replaced with real ones.
1. Choose the real PDF and set the **same volume, issue, month and year** as the issue you are replacing.
2. A yellow notice says the issue is already on the website. Its theme and summary are filled in so you can keep
   or change them. Tick **Replace the existing edition**.
3. The cover is made from page 1 of the new PDF. If the existing cover should stay, press **Keep the current cover**.
4. Press **Publish edition**. The issue now points to the new PDF; the old archive.org item is left alone
   (delete it from your archive.org account if you do not need it).

### What the page chooses for you
- The PDF is stored on archive.org as `Anuranan-Volume-N-Issue-NN.pdf` in an item called
  `anuranan-volume-N-issue-NN`. Both can be changed under **More options** before publishing.
- If an item with that name already exists on archive.org, the page stops and asks. If it is yours from an
  earlier try (for example after a cancelled upload), tick **Use the existing archive.org item**.
  archive.org refuses to write into an item that belongs to another account.
- The page count comes from the PDF. If the PDF is password-protected or damaged, the page says so, and you
  type the page count and choose a cover image yourself.

### Big files
The PDF is sent in a single upload. Aim for under about 500 MB. For larger files
(for example 700 MB or 1.5 GB), compress the PDF first (Acrobat's "Reduce File Size", or a free tool),
as very large single uploads can fail on a weak connection, and compressed PDFs also open faster for readers.
Use a wired or stable connection and keep the tab open.

---

## Part 3. If something looks wrong

| Problem | What to check |
|---|---|
| New issue does not appear | Wait two minutes; check the host's deployment status for a failed build. |
| Reader area is blank | archive.org is still processing, or the identifier is wrong. Use "Open on archive.org". |
| "archive.org refused the upload" | The access or secret key is wrong. Copy them again from archive.org/account/s3.php. |
| "does not have write access" | The GitHub token lacks **Contents: Read and write**, or is for another repository. |
| Cannot find the repository | `repo:` in `public/admin/cms/config.yml` is wrong or still says YOUR-GITHUB-USERNAME. |
| "is already on the site" | That volume and issue exist. Change them, or tick **Replace the existing edition**. |
| "already exists on archive.org" | Choose another item name under **More options**, or tick **Use the existing archive.org item** if it is yours. |
| "Could not reach GitHub" / "connection ... interrupted" | Internet problem. Check the connection and press **Retry**. |
| An issue is missing from the site | Its details are incomplete. Volume, issue, month, year and archive.org identifier are required. |
| Need to remove or fix an issue | Use `/admin/cms/` (Editor). The archive.org item can be deleted from your archive.org account. |
| Made a mistake | GitHub keeps every version. Repository → History → restore the earlier one. |

## Part 4. Handover checklist
- [ ] GitHub and archive.org accounts use a shared college email.
- [ ] Two or more administrators on the repository.
- [ ] GitHub token renewal date written down.
- [ ] When an editor leaves: remove them from the repository, ask them to delete their token, and consider
      regenerating the archive.org keys.
- [ ] This guide stored where the next team can find it.
