const VIRTUAL_FS = {
  name: 'Macintosh HD',
  type: 'folder',
  children: [
    {
      name: 'Applications',
      type: 'folder',
      children: [
        { name: 'Calculator.app', type: 'link', action: 'calculator' },
        { name: 'Notepad.app', type: 'link', action: 'notepad' },
        { name: 'Terminal.app', type: 'link', action: 'terminal' },
      ],
    },
    {
      name: 'Documents',
      type: 'folder',
      children: [
        {
          name: 'Welcome.md',
          type: 'file',
          content: `# Welcome to MacOS WebOS

This environment simulates a macOS desktop experience entirely in the browser.

## Tips
- Use the Dock or desktop icons to launch applications
- Right click the desktop for quick actions
- Try commands like \`help\`, \`open calculator\`, or \`ls\` in Terminal
- Notes sync automatically with the Notepad application

Enjoy your stay!`,
        },
        {
          name: 'Roadmap.md',
          type: 'file',
          content: `# Product Roadmap

- [ ] Offline storage with IndexedDB
- [x] Inter-app communication via EventBus
- [ ] Multi-window persistence
- [x] Utilities dashboard with live metrics`,
        },
      ],
    },
    {
      name: 'System',
      type: 'folder',
      children: [
        { name: 'About.txt', type: 'file', content: 'MacOS WebOS · Version 1.0.0' },
        { name: 'Preferences', type: 'folder', children: [] },
      ],
    },
  ],
};

const flattenTree = (node, path = []) => {
  const fullPath = [...path, node.name];
  let accumulator = [{ ...node, path: fullPath }];
  if (node.children) {
    node.children.forEach(child => {
      accumulator = accumulator.concat(flattenTree(child, fullPath));
    });
  }
  return accumulator;
};

const treeNodes = flattenTree(VIRTUAL_FS);

const createNodeElement = (node, onSelect) => {
  const element = document.createElement('div');
  element.className = 'tree-node';
  element.dataset.path = node.path.join('/');
  element.textContent = node.name;
  element.addEventListener('click', () => onSelect(node, element));
  return element;
};

export const fileExplorerApp = {
  id: 'finder',
  meta: {
    id: 'finder',
    title: 'Finder',
    icon: { type: 'emoji', symbol: '🗂️' },
    description: 'Browse the virtual filesystem and open resources',
    desktopShortcut: false,
  },
  createContent({ eventBus, appRegistry }) {
    const root = document.createElement('section');
    root.className = 'file-explorer';

    const tree = document.createElement('aside');
    tree.className = 'file-tree';

    const preview = document.createElement('article');
    preview.className = 'file-preview';
    preview.innerHTML = `<h3>Select a file to preview</h3>`;

    let activeNode = null;

    const renderPreview = node => {
      if (node.type === 'folder') {
        preview.innerHTML = `
          <h3>${node.name}</h3>
          <p>${node.children?.length ?? 0} items</p>
          <ul>
            ${(node.children ?? [])
              .map(child => `<li>${child.type === 'folder' ? '📁' : '📄'} ${child.name}</li>`)
              .join('')}
          </ul>
        `;
        return;
      }

      if (node.type === 'file') {
        preview.innerHTML = `
          <h3>${node.name}</h3>
          <pre class="preview-content">${node.content}</pre>
        `;
        eventBus.emit('finder:file-preview', node);
        return;
      }

      if (node.type === 'link') {
        preview.innerHTML = `
          <h3>${node.name}</h3>
          <p>Double click to launch ${node.action}</p>
        `;
      }
    };

    const selectNode = (node, element) => {
      if (activeNode) {
        activeNode.classList.remove('active');
      }
      activeNode = element;
      element.classList.add('active');
      renderPreview(node);
    };

    treeNodes.forEach(node => {
      const item = createNodeElement(node, selectNode);
      item.addEventListener('dblclick', () => {
        if (node.type === 'file') {
          appRegistry.launch('notepad', { focusOnly: true });
          eventBus.emit('notepad:external-open', node);
        }
        if (node.type === 'link') {
          appRegistry.launch(node.action);
        }
      });
      tree.appendChild(item);
    });

    root.append(tree, preview);

    return {
      root,
      footer: 'Finder · Virtual filesystem updated in-memory',
    };
  },
};
