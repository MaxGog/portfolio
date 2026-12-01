# GitHub Pages Deployment

## Publishing model

This repository is a dependency-free static site hosted as a GitHub Pages project site:

- **Repository:** `MaxGog/portfolio`
- **Production branch:** `main`
- **Published URL:** <https://maxgog.github.io/portfolio/>
- **Build output:** repository root
- **Workflow:** `.github/workflows/pages.yml`

The workflow runs the project validator, configures Pages, uploads the static site and deploys it. No bundler or package installation is required.

## One-time repository setup

1. Push the repository to GitHub.
2. Open **Settings → Pages**.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. Confirm the repository's Actions permissions allow the workflow to run.
5. Push to `main` or start the **Deploy GitHub Pages** workflow manually.
6. Wait for the deployment job to finish, then open the published URL.

Do not also configure branch-based deployment; the repository uses one workflow-based publishing method.

## Project-site path requirements

The production URL contains the `/portfolio/` prefix. Keep URLs relative or resolve them through the site's normalized base path; do not introduce root-absolute asset paths such as `/assets/...`.

After deployment, verify:

- the home page, 404 page and direct nested routes;
- applications, games and project detail URLs with `?id=`;
- JSON, shared HTML fragments, stylesheets and images;
- language switching and browser Back/Forward navigation.

The root `.nojekyll` file disables Jekyll processing. No custom domain or `CNAME` file is configured.

## Maintenance and safety

- Review every repository file before making the repository public; Pages content is public.
- Never commit credentials, private configuration or personal data.
- Review licenses and permissions for creative work, third-party marks and screenshots.
- Review any changes to GitHub Actions before merging them into `main`.
