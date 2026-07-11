import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { CommandRunner, CommandResult } from '../interfaces/command-runner.interface';

const execFileAsync = promisify(execFile);

export class NodeCommandRunner implements CommandRunner {
  async run(command: string, args: string[], cwd: string): Promise<CommandResult> {
    try {
      const { stdout, stderr } = await execFileAsync(command, args, {
        cwd,
        maxBuffer: 10 * 1024 * 1024,
        windowsHide: true,
      });

      return {
        exitCode: 0,
        stdout: stdout.toString(),
        stderr: stderr.toString(),
      };
    } catch (error) {
      const execError = error as NodeJS.ErrnoException & {
        stdout?: string | Buffer;
        stderr?: string | Buffer;
        code?: number | string;
      };

      return {
        exitCode: typeof execError.code === 'number' ? execError.code : 1,
        stdout: execError.stdout?.toString() ?? '',
        stderr: execError.stderr?.toString() ?? execError.message,
      };
    }
  }
}
