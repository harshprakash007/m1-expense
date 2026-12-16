const EXIT_CODES = { SIGINT: 130, SIGTERM: 143 };

let phase = "idle"; // "idle" | "saving" | "saved"
let stopRequested = false;

// task is a function, so the save starts only after phase is set
export async function runCritical(task) {
  phase = "saving";
  try {
    const result = await task();
    phase = "saved";
    return result;
  } catch (err) {
    phase = "idle";
    throw err;
  }
}

export function installSignalHandlers({ onForceStop }) {
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      const code = EXIT_CODES[signal];
      const again = signal === "SIGINT" ? "press Ctrl+C again" : "send SIGTERM again";

      if (phase === "saving" && !stopRequested) {
        // don't exit: the save finishes, then the process ends by itself with this code
        stopRequested = true;
        process.exitCode = code;
        console.error(`Finishing the save before stopping (${again} to force)...`);
        return;
      }

      if (phase === "saving") {
        onForceStop();
        console.error(
          'Stopped during the save. The expense may or may not have been saved; run "list" to check.',
        );
      } else if (phase === "saved") {
        console.error("Interrupted. Your change was already saved.");
      } else {
        console.error("Interrupted. Nothing was changed.");
      }
      process.exit(code);
    });
  }
}

export function installCrashHandlers({ debug, onCrash }) {
  const crash = (err) => {
    onCrash();
    if (debug && err instanceof Error) {
      console.error(err.stack);
    } else {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Error: ${message}`);
    }
    if (phase === "saving") {
      console.error('The last change may or may not have been saved; run "list" to check.');
    }
    // never carry on: after an unexpected error the state is unknown
    process.exit(1);
  };
  process.on("uncaughtException", crash);
  process.on("unhandledRejection", crash);
}
