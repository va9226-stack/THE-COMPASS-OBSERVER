import { spawn } from "child_process";
import fs from "fs";
import path from "path";

interface Command {
  CMD: string;
  ARGS?: string[];
}

interface Target {
  name: string;
  description?: string;
  workdir?: string;
  build_command?: string;
  gradle_command?: string;
  commands?: Command[];
  workspace?: string;
  project_file?: string;
}

interface OmniManifest {
  ID: string;
  NAME: string;
  TARGETS: { [key: string]: Target };
  POST_BUILD?: Target[];
}

/**
 * Reads a JSON manifest from disk
 */
export function loadManifest(manifestPath: string): OmniManifest {
  const raw = fs.readFileSync(manifestPath, "utf-8");
  return JSON.parse(raw);
}

/**
 * Runs a single shell command in a given directory
 */
function runCommand(cmd: string, args: string[] = [], cwd: string = process.cwd()): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd, shell: true, stdio: "inherit" });

    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Command "${cmd} ${args.join(" ")}" failed with code ${code}`));
    });
  });
}

/**
 * Runs all commands defined in a target
 */
async function runTarget(target: Target) {
  const cwd = target.workdir || process.cwd();

  console.log(`\n=== Building target: ${target.name} ===`);
  
  if (target.build_command) {
    console.log(`Running build_command: ${target.build_command}`);
    await runCommand(target.build_command, [], cwd);
  }

  if (target.gradle_command) {
    console.log(`Running gradle_command: ${target.gradle_command}`);
    await runCommand(target.gradle_command, [], cwd);
  }

  if (target.commands) {
    for (const cmdObj of target.commands) {
      const args = cmdObj.ARGS || [];
      console.log(`Running CMD: ${cmdObj.CMD} ${args.join(" ")}`);
      await runCommand(cmdObj.CMD, args, cwd);
    }
  }
}

/**
 * Omni-build function: runs all targets sequentially
 */
export async function runOmniBuild(manifestPath: string) {
  try {
    const manifest = loadManifest(manifestPath);

    for (const [key, target] of Object.entries(manifest.TARGETS)) {
      console.log(`\n>>> Starting target: ${key}`);
      await runTarget(target);
      console.log(`>>> Finished target: ${key}`);
    }

    if (manifest.POST_BUILD) {
      for (const step of manifest.POST_BUILD) {
        console.log(`\n>>> Running post-build step: ${step.name || step.name}`);
        await runTarget(step);
      }
    }

    console.log("\n✅ Omni-build finished successfully!");
  } catch (err) {
    console.error("\n❌ Omni-build failed:", err);
  }
}

/**
 * Runner function to execute the build from the command line.
 */
async function main() {
    const manifestArg = process.argv[2];
    if (!manifestArg) {
        console.error("Error: Manifest path not provided.");
        console.log("Usage: tsx scripts/omni-build.ts <path_to_manifest.json>");
        process.exit(1);
    }
    const manifestPath = path.resolve(process.cwd(), manifestArg);
    
    if (!fs.existsSync(manifestPath)) {
        console.error(`Error: Manifest file not found at ${manifestPath}`);
        process.exit(1);
    }

    await runOmniBuild(manifestPath);
}

main().catch((err) => {
    console.error("Omni-build runner failed unexpectedly:", err);
    process.exit(1);
});
