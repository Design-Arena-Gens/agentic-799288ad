export class AppRegistry {
  constructor({ eventBus, windowManager }) {
    this.eventBus = eventBus;
    this.windowManager = windowManager;
    this.apps = new Map();
    this.openWindows = new Map();
  }

  register(appDefinition) {
    this.apps.set(appDefinition.id, appDefinition);
  }

  launch(appId, options = {}) {
    const app = this.apps.get(appId);
    if (!app) {
      throw new Error(`App "${appId}" is not registered`);
    }

    if (options.focusOnly && this.openWindows.has(appId)) {
      const windowId = this.openWindows.get(appId);
      this.windowManager.restoreWindow(windowId);
      this.windowManager.focusWindow(windowId);
      return windowId;
    }

    const windowRecord = this.windowManager.createWindow(app.meta);
    this.openWindows.set(appId, windowRecord.id);
    const content = app.createContent({
      windowId: windowRecord.id,
      eventBus: this.eventBus,
      appRegistry: this,
    });
    this.windowManager.mountContent(windowRecord.id, content.root);
    if (content.footer) {
      this.windowManager.setFooter(windowRecord.id, content.footer);
    } else {
      this.windowManager.setFooter(windowRecord.id, app.meta.footer ?? '');
    }
    this.eventBus.emit('app:launched', { appId, windowId: windowRecord.id });
    return windowRecord.id;
  }

  close(appId) {
    const windowId = this.openWindows.get(appId);
    if (!windowId) return;
    this.windowManager.closeWindow(windowId);
    this.openWindows.delete(appId);
  }

  isOpen(appId) {
    return this.openWindows.has(appId);
  }

  getMeta(appId) {
    return this.apps.get(appId)?.meta ?? null;
  }

  getApps() {
    return Array.from(this.apps.values());
  }

  bindWindowEvents() {
    this.eventBus.on('window:closed', record => {
      for (const [appId, windowId] of this.openWindows.entries()) {
        if (windowId === record.id) {
          this.openWindows.delete(appId);
          this.eventBus.emit('app:closed', { appId });
          break;
        }
      }
    });
    this.eventBus.on('window:minimized', record => {
      const appMeta = this.windowManager.windows.get(record.id);
      if (!appMeta) return;
      this.eventBus.emit('app:minimized', { appId: appMeta.appId });
    });
  }
}
