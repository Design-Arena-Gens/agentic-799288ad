export class ContextMenu {
  constructor({ root, desktopArea, eventBus }) {
    this.root = root;
    this.desktopArea = desktopArea;
    this.eventBus = eventBus;
    this.isVisible = false;
  }

  initialize() {
    this.desktopArea.addEventListener('contextmenu', event => {
      event.preventDefault();
      this.show(event);
    });
    window.addEventListener('click', () => {
      if (this.isVisible) {
        this.hide();
      }
    });
  }

  show(event) {
    this.root.innerHTML = '';
    this.root.classList.remove('hidden');
    this.root.style.left = `${event.clientX}px`;
    this.root.style.top = `${event.clientY}px`;
    this.isVisible = true;

    const actions = [
      { label: 'New Note', event: 'context:new-note' },
      { label: 'Open Calculator', event: 'context:open-calculator' },
      { label: 'Toggle Dark Mode', event: 'context:toggle-dark-mode' },
      { label: 'Show System Utilities', event: 'context:show-utilities' },
    ];

    actions.forEach(action => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = action.label;
      button.addEventListener('click', e => {
        e.stopPropagation();
        this.hide();
        this.eventBus.emit(action.event);
      });
      this.root.appendChild(button);
    });
  }

  hide() {
    this.root.classList.add('hidden');
    this.isVisible = false;
  }
}
