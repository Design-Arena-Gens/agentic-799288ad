export class DesktopIcons {
  constructor({ root, appRegistry }) {
    this.root = root;
    this.appRegistry = appRegistry;
  }

  initialize(apps) {
    const wallpaper = document.createElement('div');
    wallpaper.className = 'wallpaper';

    const grid = document.createElement('section');
    grid.className = 'desktop-grid';

    apps.forEach(app => {
      if (app.meta.desktopShortcut === false) return;
      const icon = document.createElement('button');
      icon.type = 'button';
      icon.className = 'desktop-icon';
      icon.dataset.appId = app.id;

      if (app.meta.icon?.type === 'emoji') {
        const span = document.createElement('span');
        span.className = 'icon-fallback';
        span.textContent = app.meta.icon.symbol;
        icon.appendChild(span);
      } else if (app.meta.icon?.type === 'img') {
        const img = document.createElement('img');
        img.src = app.meta.icon.src;
        img.alt = `${app.meta.title} icon`;
        icon.appendChild(img);
      } else {
        const span = document.createElement('span');
        span.className = 'icon-fallback';
        span.textContent = '📄';
        icon.appendChild(span);
      }

      const label = document.createElement('span');
      label.textContent = app.meta.title;
      icon.appendChild(label);

      icon.addEventListener('dblclick', () => {
        this.appRegistry.launch(app.id);
      });

      grid.appendChild(icon);
    });

    this.root.innerHTML = '';
    this.root.appendChild(wallpaper);
    this.root.appendChild(grid);
  }
}
