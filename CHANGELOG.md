# Changelog

## Unreleased

## 0.1.2 - 2026-12-27

### Fixed

- Publish the initial package when `npm` on the `PATH` is npm 12, which changed the JSON output of
  `npm pack` and `npm view`.

### Changed

- Upgrade `@inquirer/prompts` from `8.8.2` to `10.0.0` and narrow supported Node.js engines to
  `^22.22.2 || ^24.15.0 || >=26.0.0`.

## [0.1.1] - 2026-11-30

### Added

- Let templates automatically apply shared branch, release-tag, and release-environment controls
  after creating a GitHub repository.
- Turn on "Automatically delete head branches" for every GitHub repository `new` creates, and stop
  when GitHub does not confirm the setting.

### Changed

- Adopt the shared 2h2d Oxlint policy, including the blanket ban on non-const type assertions.

### Fixed

- Keep npm login and initial-publication output, including one-time authentication links, out of
  the terminal. `new` opens the links in the browser, prints only status lines, npm error codes, and
  npm's error explanations with every URL removed, and verifies the published bytes and dist-tag against the packed archive. Initial publication now
  requires a macOS terminal.
- Pass the staged package archive as an absolute path so npm treats it as a local tarball.
- Read the npm stage ID from the package-keyed JSON response.

### Security

- Isolate npm trusted-publishing credentials from package builds and stage the exact attested package archive.
- Require dependency installation without lifecycle scripts and an independently built digest from the SSH-signed release commit before staging.
- Use one exact package-content manifest across local and CI validation, and suppress lifecycle scripts while CI packs the archive.
- Require code-owner review for release policy, protect `main` and `v*` refs, and gate npm OIDC behind a reviewed tag-only environment.

## [0.1.0] - 2026-08-07

### Added

- Let npm package templates validate name availability, authenticate interactively, and publish an initial package release.
- Add `--no-npm-publish` to skip initial publication while retaining package-name validation.

### Fixed

- Preserve template newlines after Eta interpolation tags.
- Create initial commits for mise-managed projects inside their project tool environment.

## [0.0.3] - 2026-08-01

### Fixed

- Initialize Git before running template commands so project checks can inspect the repository.

## [0.0.2] - 2026-08-01

### Fixed

- Upgrade the TOML parser to address a denial-of-service vulnerability.
- Use a Conventional Commit message when initializing generated Git repositories.

## [0.0.1] - 2026-07-06

### Added

- Added project scaffolding from local and GitHub-hosted template collections.
- Added template source resolution from `--template-source`, `NEW_CLI_TEMPLATE_SOURCE`, local `./templates`, and global config.
- Added Eta-based template rendering with interpolation for file paths, defaults, and template commands.
- Added interactive prompts and `--yes` flows for template selection, project names, and template variables.
- Added kebab-case CLI flags for supplying template variables non-interactively.
- Added template listing with `--list` and per-template help with `new <template> --help`.
- Added generated-project git initialization, template command execution, and optional GitHub repository creation with `gh`.
- Added global defaults from config, git, npm, and GitHub CLI metadata.

### Fixed

- Improved the Ctrl+C prompt cancellation message.
- Removed duplicate available-template output before the interactive template picker.
