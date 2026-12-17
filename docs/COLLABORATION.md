# Collaboration

## Initial setup

1. Open the private repository: https://github.com/EhsanNM94/heartbound
2. Clone it to your development workspace.
3. Invite the teammate through repository Settings → Collaborators. A private-repository URL alone does not grant access.
4. Share the editable Figma file separately.
5. Add the teammate's existing Claude implementation and document its actual setup commands.

## Branch workflow

~~~sh
git clone https://github.com/EhsanNM94/heartbound.git
cd heartbound
git switch -c feature/short-description
# Make a focused change and run the project's documented checks.
git add <changed-files>
git commit -m "Describe the user-visible change"
git push -u origin feature/short-description
~~~

Open a pull request into main. Keep changes small enough for the other person to review.

## Pull requests

Include the purpose, affected screen IDs, behavior changes and relevant validation. Add a screenshot or brief recording when the UI changes. Identify deliberate deviations from Figma.

Do not work directly on another person's active branch. Update your branch from main before merging and resolve conflicts with the feature owner.

## Design and code

Figma owns the current approved visual and interaction design. GitHub owns application code, implementation decisions and versioned handoff snapshots.

When approved design changes land, update the affected exports, tokens and specifications in the same PR as the corresponding implementation when practical.

## Assets and secrets

Keep credentials, tokens and local environment files out of commits. Use an example environment file with placeholder values if the application needs configuration.

Portrait filenames describe fictional project roles. Maya and Luca were generated for this prototype; Alex and the sponsored image were exported from existing Figma assets.
