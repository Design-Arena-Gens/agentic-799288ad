const COMMANDS = {
  help: {
    description: 'List available commands',
  },
  clear: {
    description: 'Clear the terminal output',
  },
  date: {
    description: 'Show the current date and time',
  },
  echo: {
    description: 'Print text to the terminal',
  },
  ls: {
    description: 'List installed applications',
  },
  open: {
    description: 'Open an application, e.g. open calculator',
  },
  theme: {
    description: 'Toggle dark mode',
  },
};

const normalizeCommand = input => input.trim().toLowerCase();

export const terminalApp = {
  id: 'terminal',
  meta: {
    id: 'terminal',
    title: 'Terminal',
    icon: { type: 'emoji', symbol: '⌨️' },
    description: 'Execute simulated shell commands',
  },
  createContent({ eventBus, appRegistry }) {
    const root = document.createElement('section');
    root.className = 'terminal';

    const log = document.createElement('div');
    log.className = 'terminal-log';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'terminal-input';
    input.placeholder = 'Type a command — try "help"';
    input.autocomplete = 'off';

    const print = message => {
      const line = document.createElement('div');
      line.innerHTML = message;
      log.appendChild(line);
      log.scrollTop = log.scrollHeight;
    };

    const printPrompt = command => {
      print(`<span class="terminal-prompt">webos@desktop</span> $ ${command ?? ''}`);
    };

    const execute = commandLine => {
      const [command, ...args] = commandLine.trim().split(/\s+/);
      const normalized = normalizeCommand(command ?? '');

      if (!normalized) return;

      if (normalized === 'clear') {
        log.innerHTML = '';
        return;
      }

      if (!COMMANDS[normalized]) {
        print(`command not found: ${normalized}`);
        return;
      }

      switch (normalized) {
        case 'help': {
          Object.entries(COMMANDS).forEach(([name, meta]) => {
            print(`<strong>${name}</strong> — ${meta.description}`);
          });
          break;
        }
        case 'date': {
          print(new Date().toString());
          break;
        }
        case 'echo': {
          print(args.join(' '));
          break;
        }
        case 'ls': {
          const apps = appRegistry.getApps().map(app => app.meta.title);
          print(apps.join('    '));
          break;
        }
        case 'open': {
          const target = args.join(' ').trim();
          if (!target) {
            print('Usage: open <application>');
            break;
          }
          const app = appRegistry
            .getApps()
            .find(
              a =>
                normalizeCommand(a.meta.title) === normalizeCommand(target) ||
                normalizeCommand(a.id) === normalizeCommand(target)
            );
          if (!app) {
            print(`No application named "${target}"`);
            break;
          }
          appRegistry.launch(app.id);
          print(`Opening ${app.meta.title}…`);
          break;
        }
        case 'theme': {
          eventBus.emit('ui:toggle-theme');
          print('Toggling appearance…');
          break;
        }
        default:
          print(`Executed ${normalized}`);
      }
    };

    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        const value = input.value;
        printPrompt(value);
        execute(value);
        input.value = '';
      }
    });

    root.append(log, input);
    print('Welcome to WebOS Terminal — type "help" to get started.');

    return {
      root,
      footer: 'Terminal · Simulated shell for automation and shortcuts',
    };
  },
};
