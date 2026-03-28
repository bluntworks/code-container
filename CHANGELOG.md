# Changelog

## Unreleased

### Added

- **Git worktree support** -- `container run` now prompts to create a git worktree when the target is a git repo. Each worktree gets its own isolated container. Worktrees are created as siblings to the repo (e.g. `orev-feature-a`).
  - New file: `src/worktree.ts` with `isGitRepo`, `promptForWorktree`, `createWorktree`, `worktreeExists`
  - New utility: `promptText()` in `src/utils.ts`
- **Zsh with Oh My Zsh** -- Container shell changed from bash to zsh with robbyrussell theme
- **YOLO prompt prefix** -- Container prompt shows `YOLO` in bold red to clearly indicate you're inside a container
- **Neovim (latest)** -- Installed from GitHub releases (not apt) to support LazyVim. Custom nvim config copied from `nvim-config/` directory.
- **Additional tools** -- `ripgrep`, `fd-find`, `pnpm` pre-installed in container

### Changed

- **Non-root user** -- Container runs as `ubuntu` user (with `HOME=/root` for mount compatibility). Enables `claude --dangerously-skip-permissions`.
- **Claude Code install method** -- Switched from `curl | bash` installer to `npm install -g @anthropic-ai/claude-code` for reliability in Docker builds
- **Node.js version** -- Bumped from 22 to 24
- **Shell in `docker exec`** -- Changed from `/bin/bash` to `/bin/zsh` in `src/docker.ts`

### Removed

- **Unused CLI tools** -- Removed Opencode, Codex CLI, Gemini CLI, and GitHub Copilot CLI from Dockerfile (only Claude Code retained)

### Dockerfile (`~/.code-container/Dockerfile`)

- Added skills mount support via `MOUNTS.txt` for symlinked skill directories
- Pre-created `.cache`, `.local`, `.zsh_history` with correct permissions for ubuntu user

## v2.3.0

See [Release/v2.3.0 (#22)](https://github.com/kevinMEH/code-container/pull/22)

## v2.2.0

See [Release/v2.2.0 (#21)](https://github.com/kevinMEH/code-container/pull/21)

## v2.1.1

See [Release/v2.1.1 (#19)](https://github.com/kevinMEH/code-container/pull/19)

## v2.1.0

See [Release/v2.1.0 (#16)](https://github.com/kevinMEH/code-container/pull/16)
