export class Dock {
  constructor({ root, appRegistry, eventBus }) {
    this.root = root;
    this.appRegistry = appRegistry;
    this.eventBus = eventBus;
    this.items = new Map();
  }

  initialize(apps) {
    this.root.innerHTML = '';
    apps.forEach(app => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'dock-item';
      item.title = app.meta.title;
      item.dataset.appId = app.id;

      if (app.meta.icon?.type === 'emoji') {
        const span = document.createElement('span');
        span.className = 'icon-fallback';
        span.textContent = app.meta.icon.symbol;
        item.appendChild(span);
      } else if (app.meta.icon?.type === 'img') {
        const img = document.createElement('img');
        img.src = app.meta.icon.src;
        img.alt = `${app.meta.title} icon`;
        item.appendChild(img);
      } else {
        const span = document.createElement('span');
        span.className = 'icon-fallback';
        span.textContent = '🖥️';
        item.appendChild(span);
      }

      const indicator = document.createElement('span');
      indicator.className = 'dock-indicator';
      item.appendChild(indicator);

      item.addEventListener('click', () => {
        this.appRegistry.launch(app.id, { focusOnly: true });
      });

      this.items.set(app.id, item);
      this.root.appendChild(item);
    });

    this.eventBus.on('app:launched', ({ appId }) => this.setActive(appId, true));
    this.eventBus.on('app:closed', ({ appId }) => this.setActive(appId, false));
  }

  setActive(appId, active) {
    const item = this.items.get(appId);
    if (!item) return;
    item.classList.toggle('active', active);
  }
}
