const STORAGE_KEY = 'webos.notepad.content';
const DEFAULT_CONTENT = `# Quick Notes
- Double-click files in File Explorer to open them here
- Your notes are saved automatically
- Use Cmd/Ctrl + Enter to create a timestamp`;

export const notepadApp = {
  id: 'notepad',
  meta: {
    id: 'notepad',
    title: 'Notepad',
    icon: { type: 'emoji', symbol: '📝' },
    description: 'Lightweight markdown-friendly note taking',
  },
  createContent({ eventBus }) {
    const root = document.createElement('section');
    const toolbar = document.createElement('div');
    toolbar.className = 'notepad-tools';

    const status = document.createElement('span');
    status.textContent = 'Saved';

    const exportBtn = document.createElement('button');
    exportBtn.className = 'button';
    exportBtn.textContent = 'Export';

    const clearBtn = document.createElement('button');
    clearBtn.className = 'button';
    clearBtn.textContent = 'Clear';

    toolbar.append(status, clearBtn, exportBtn);

    const textarea = document.createElement('textarea');
    textarea.className = 'notepad-area';
    textarea.value = localStorage.getItem(STORAGE_KEY) ?? DEFAULT_CONTENT;

    let debounceId;

    const markSaved = () => {
      status.textContent = `Saved · ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    };

    const save = () => {
      localStorage.setItem(STORAGE_KEY, textarea.value);
      markSaved();
      eventBus.emit('notepad:save', textarea.value);
    };

    textarea.addEventListener('input', () => {
      status.textContent = 'Saving…';
      clearTimeout(debounceId);
      debounceId = setTimeout(save, 400);
    });

    textarea.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'enter') {
        event.preventDefault();
        const timestamp = `\n\n---\n${new Date().toLocaleString()}\n`;
        const { selectionStart, selectionEnd } = textarea;
        textarea.setRangeText(timestamp, selectionStart, selectionEnd, 'end');
        textarea.dispatchEvent(new Event('input'));
      }
    });

    exportBtn.addEventListener('click', () => {
      const blob = new Blob([textarea.value], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `notes-${new Date().toISOString().slice(0, 10)}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      eventBus.emit('notification:push', 'Notepad exported successfully');
    });

    clearBtn.addEventListener('click', () => {
      if (confirm('Clear all notes?')) {
        textarea.value = '';
        textarea.dispatchEvent(new Event('input'));
      }
    });

    const externalHandler = file => {
      textarea.value = file.content;
      textarea.dispatchEvent(new Event('input'));
      eventBus.emit('notification:push', `Loaded ${file.name} into Notepad`);
    };

    const unsubscribe = eventBus.on('notepad:external-open', externalHandler);
    const removeClosedListener = eventBus.on('window:closed', record => {
      if (record.appId === 'notepad') {
        unsubscribe();
        removeClosedListener();
      }
    });

    markSaved();

    root.append(toolbar, textarea);

    return {
      root,
      footer: 'Auto-saves every keystroke · Supports Markdown syntax',
    };
  },
};
