# GitHub Repository and Pages Setup

## 1. Repository

The intended repository is:

- **Owner:** `MaxGog`
- **Repository:** `portfolio`
- **Default branch:** `main`
- **Visibility:** Public, if you want to use GitHub Pages on GitHub Free
- **Expected project-site URL:** `https://maxgog.github.io/portfolio/`

Create the repository without generating another README, license or `.gitignore` if you are pushing this existing project. Keep the files already present in this repository.

Before making it public, review the contents of the repository. GitHub Pages sites are publicly accessible, and all committed files should be treated as public.

## 2. Enable GitHub Pages

This project is a plain static site. It has no build step, so branch-based deployment is the simplest option and avoids maintaining a redundant workflow.

1. Push the initial commit to the `main` branch.
2. Open the repository on GitHub.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Select branch **`main`** and folder **`/(root)`**.
6. Click **Save**.
7. Wait for the Pages deployment to finish. The site URL will appear in the Pages settings.

The repository root contains `index.html` and `404.html`, which are the entry and not-found pages for this setup.

Official guide: [Configuring a publishing source for GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## 3. Keep deployment simple

Do not add a GitHub Actions Pages deployment workflow while branch-based deployment is in use. If the project later gains a build, automated validation or another deployment requirement, switch the Pages source to **GitHub Actions** and document that change. Do not run two competing deployment methods.

The `.nojekyll` file is included because the site is a static file tree and does not need Jekyll processing.

## 4. Update workflow

For routine site updates:

1. Edit the relevant HTML, CSS, JavaScript, JSON or asset files locally.
2. Run the local checks described in `DEVELOPMENT_GUIDE.md`.
3. Review the changes with `git diff`.
4. Commit a focused change with a Conventional Commit-style message.
5. Push to `main`.
6. Check the Pages deployment status under the repository's **Actions** tab and verify the live site.

For larger changes, use a short-lived branch and merge it into `main` after testing. Keep `main` deployable.

## 5. Project-site path requirements

This is a project site, not an account site (`MaxGog.github.io`). Its URL includes `/portfolio/`. Keep using the relative path strategy documented in `ARCHITECTURE.md`; avoid paths beginning with `/`.

Test at least:

- the home page;
- an application catalogue and detail URL;
- the games catalogue and detail URL;
- the Artworks page;
- the 404 page;
- language switching;
- JSON and image loading.

## 6. Repository maintenance and security

- Never commit API keys, passwords, access tokens, private configuration or personal data.
- Keep `.gitignore` current; do not commit `.DS_Store`, editor state, logs or build output.
- Review third-party assets and their licenses before publishing.
- Enable two-factor authentication on the GitHub account.
- Review any future GitHub Actions before adding them.
- No custom domain is configured. Add one only after choosing the domain and configuring it through GitHub Pages settings; do not add a speculative `CNAME` file.

## 7. Launch checklist

- [ ] Repository is `MaxGog/portfolio`.
- [ ] Default branch is `main`.
- [ ] Repository visibility is intentional.
- [ ] The initial commit is pushed.
- [ ] Pages source is `main` / `/(root)`.
- [ ] `index.html`, `404.html` and `.nojekyll` are at the repository root.
- [ ] The published URL includes `/portfolio/`.
- [ ] Relative links, images, JSON and shared fragments work on the published site.
- [ ] No secrets or private files are committed.
- [ ] Code and creative-asset licensing have been reviewed.
