import { EventBus } from './core/eventBus.js';
import { WindowManager } from './core/windowManager.js';
import { AppRegistry } from './core/appRegistry.js';
import { Dock } from './ui/dock.js';
import { MenuBar } from './ui/menuBar.js';
import { DesktopIcons } from './ui/desktopIcons.js';
import { ContextMenu } from './ui/contextMenu.js';
import { NotificationCenter } from './ui/notificationCenter.js';
import {
  calculatorApp,
  notepadApp,
  fileExplorerApp,
  terminalApp,
  systemUtilitiesApp,
} from './apps/index.js';

const bootstrap = () => {
  const eventBus = new EventBus();
  const desktopArea = document.getElementById('desktop-area');
  const dockRoot = document.getElementById('dock');
  const menubarRoot = document.getElementById('menubar');
  const contextMenuRoot = document.getElementById('context-menu');
  const template = document.getElementById('window-template');
  const notificationRoot = document.getElementById('notification-center');

  const windowManager = new WindowManager({
    desktopArea,
    template,
    eventBus,
  });

  const appRegistry = new AppRegistry({ eventBus, windowManager });
  const dock = new Dock({ root: dockRoot, appRegistry, eventBus });
  const menuBar = new MenuBar({ root: menubarRoot, eventBus, appRegistry });
  const desktopIcons = new DesktopIcons({ root: desktopArea, appRegistry });
  const contextMenu = new ContextMenu({
    root: contextMenuRoot,
    desktopArea,
    eventBus,
  });
  const notifications = new NotificationCenter({ root: notificationRoot });

  appRegistry.register(calculatorApp);
  appRegistry.register(notepadApp);
  appRegistry.register(fileExplorerApp);
  appRegistry.register(terminalApp);
  appRegistry.register(systemUtilitiesApp);

  const apps = appRegistry.getApps();
  desktopIcons.initialize(apps);
  dock.initialize(apps);
  menuBar.initialize();
  contextMenu.initialize();
  appRegistry.bindWindowEvents();

  eventBus.on('notification:push', message => notifications.push(message));
  eventBus.on('context:new-note', () => appRegistry.launch('notepad'));
  eventBus.on('context:open-calculator', () => appRegistry.launch('calculator'));
  eventBus.on('context:toggle-dark-mode', () => toggleTheme());
  eventBus.on('context:show-utilities', () => appRegistry.launch('utilities'));
  eventBus.on('ui:toggle-theme', () => toggleTheme());

  eventBus.on('notepad:external-open', file => {
    localStorage.setItem('webos.notepad.content', file.content);
    eventBus.emit('notification:push', `Loaded ${file.name} into Notepad`);
  });

  eventBus.on('app:launched', ({ appId }) => {
    dock.setActive(appId, true);
  });

  eventBus.on('app:closed', ({ appId }) => {
    dock.setActive(appId, false);
  });

  const toggleTheme = () => {
    document.body.classList.toggle('theme-light');
    document.body.classList.toggle('theme-dark');
  };

  document.body.classList.add('theme-dark');

  ['finder', 'terminal'].forEach(id => appRegistry.launch(id));
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
