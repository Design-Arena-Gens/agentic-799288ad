export class MenuBar {
  constructor({ root, eventBus, appRegistry }) {
    this.root = root;
    this.eventBus = eventBus;
    this.appRegistry = appRegistry;
    this.activeAppId = null;
    this.clockInterval = null;
  }

  initialize() {
    this.render();
    this.eventBus.on('window:focused', record => {
      this.activeAppId = record.appId;
      this.render();
    });
    this.eventBus.on('app:closed', ({ appId }) => {
      if (this.activeAppId === appId) {
        this.activeAppId = null;
        this.render();
      }
    });
  }

  render() {
    const left = document.createElement('div');
    left.className = 'menubar-section';

    const apple = document.createElement('span');
    apple.textContent = '';
    apple.style.fontSize = '17px';
    left.appendChild(apple);

    const activeLabel = document.createElement('span');
    activeLabel.textContent =
      this.appRegistry.getMeta(this.activeAppId)?.title ?? 'Finder';
    left.appendChild(activeLabel);

    const right = document.createElement('div');
    right.className = 'menubar-section';

    const status = document.createElement('span');
    status.textContent = '100%';
    right.appendChild(status);

    const clock = document.createElement('span');
    clock.id = 'menubar-clock';
    clock.textContent = this.getTimeString();
    right.appendChild(clock);

    this.root.innerHTML = '';
    this.root.appendChild(left);
    this.root.appendChild(right);

    if (this.clockInterval) {
      clearInterval(this.clockInterval);
    }
    this.clockInterval = setInterval(() => {
      const node = document.getElementById('menubar-clock');
      if (node) {
        node.textContent = this.getTimeString();
      }
    }, 60000);
  }

  getTimeString() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
