import { spawnSync } from "child_process";
import * as path from "path";
import * as fs from "fs";
import { printInfo, printSuccess, printError, printWarning, promptYesNo, promptText } from "./utils";

export function isGitRepo(dirPath: string): boolean {
  const result = spawnSync("git", ["-C", dirPath, "rev-parse", "--is-inside-work-tree"], {
    stdio: "pipe",
  });
  return result.status === 0;
}

function worktreeExists(worktreePath: string): boolean {
  if (!fs.existsSync(worktreePath)) {
    return false;
  }
  const gitPath = path.join(worktreePath, ".git");
  if (!fs.existsSync(gitPath)) {
    return false;
  }
  const stat = fs.statSync(gitPath);
  // Worktrees have a .git file (not directory) pointing to the main repo
  return stat.isFile();
}

function createWorktree(repoPath: string, worktreePath: string, branchName: string): boolean {
  // Try creating with a new branch
  const result = spawnSync("git", ["-C", repoPath, "worktree", "add", worktreePath, "-b", branchName], {
    stdio: "pipe",
    encoding: "utf-8",
  });

  if (result.status === 0) {
    return true;
  }

  // Branch may already exist, try attaching to it
  const fallback = spawnSync("git", ["-C", repoPath, "worktree", "add", worktreePath, branchName], {
    stdio: "pipe",
    encoding: "utf-8",
  });

  if (fallback.status === 0) {
    return true;
  }

  printError(`Failed to create worktree: ${fallback.stderr.trim()}`);
  return false;
}

/** Checks if a path is a git worktree and removes it if so. */
export function removeWorktreeIfExists(worktreePath: string): void {
  const gitPath = path.join(worktreePath, ".git");
  if (!fs.existsSync(gitPath)) {
    return;
  }
  const stat = fs.statSync(gitPath);
  if (!stat.isFile()) {
    return;
  }

  // Read the .git file to find the source repo
  const content = fs.readFileSync(gitPath, "utf-8").trim();
  const match = content.match(/^gitdir:\s*(.+)$/);
  if (!match) {
    return;
  }

  // The gitdir points to something like /path/to/repo/.git/worktrees/name
  // Walk up to find the repo root's .git directory
  const gitdir = match[1];
  const worktreesIdx = gitdir.indexOf("/.git/worktrees/");
  if (worktreesIdx === -1) {
    return;
  }

  const repoPath = gitdir.substring(0, worktreesIdx);
  printInfo(`Removing git worktree at ${worktreePath}`);
  const result = spawnSync("git", ["-C", repoPath, "worktree", "remove", worktreePath, "--force"], {
    stdio: "pipe",
    encoding: "utf-8",
  });

  if (result.status === 0) {
    printSuccess("Git worktree removed");
  } else {
    printWarning(`Could not remove worktree: ${result.stderr.trim()}`);
    printInfo("You may need to remove it manually: git worktree remove " + worktreePath);
  }
}

/** Prompts user and returns worktree path, or null if declined. */
export async function promptForWorktree(repoPath: string): Promise<string | null> {
  const useWorktree = await promptYesNo("Use git worktree?");
  if (!useWorktree) {
    return null;
  }

  const repoParent = path.dirname(repoPath);
  const repoName = path.basename(repoPath);

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const name = await promptText("Worktree name");
    if (!name) {
      printWarning("Name cannot be empty");
      continue;
    }

    const worktreePath = path.join(repoParent, `${repoName}-${name}`);

    if (worktreeExists(worktreePath)) {
      printInfo(`Worktree already exists at ${worktreePath}`);
      const reuse = await promptYesNo("Use existing worktree?");
      if (reuse) {
        return worktreePath;
      }
      continue;
    }

    if (fs.existsSync(worktreePath)) {
      printError(`Directory already exists at ${worktreePath} and is not a worktree`);
      continue;
    }

    printInfo(`Creating worktree at ${worktreePath}`);
    if (createWorktree(repoPath, worktreePath, name)) {
      printInfo(`Worktree created on branch '${name}'`);
      return worktreePath;
    }

    const retry = await promptYesNo("Try a different name?");
    if (!retry) {
      return null;
    }
  }
}
