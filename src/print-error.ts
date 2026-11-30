import chalk from 'chalk';

export function printError(message: string) {
  process.stdout.write(chalk.whiteBright.bgRedBright.bold(`\n${message}\n\n`));
}
