const SNAP_THRESHOLD = 24;

export class WindowManager {
  constructor({ desktopArea, template, eventBus }) {
    this.desktopArea = desktopArea;
    this.template = template;
    this.eventBus = eventBus;
    this.zIndex = 10;
    this.windows = new Map();
    this.activeWindowId = null;
    this.desktopBounds = this.desktopArea.getBoundingClientRect();
    window.addEventListener('resize', () => {
      this.desktopBounds = this.desktopArea.getBoundingClientRect();
    });
  }

  createWindow(appMeta) {
    const windowId =
      (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `window-${Date.now()}-${Math.random().toString(16).slice(2)}`);
    const node = this.template.content.firstElementChild.cloneNode(true);
    node.id = windowId;
    node.style.left = `${120 + Math.random() * 120}px`;
    node.style.top = `${80 + Math.random() * 80}px`;
    node.querySelector('.window-title').textContent = appMeta.title;
    node.dataset.appId = appMeta.id;
    this.desktopArea.appendChild(node);
    this.setupControls(node, windowId);
    this.makeDraggable(node, windowId);
    this.focusWindow(windowId);

    const windowRecord = {
      id: windowId,
      appId: appMeta.id,
      node,
      isMaximized: false,
      previousRect: null,
    };

    this.windows.set(windowId, windowRecord);
    this.eventBus.emit('window:created', windowRecord);
    return windowRecord;
  }

  mountContent(windowId, content) {
    const record = this.windows.get(windowId);
    if (!record) return;
    const body = record.node.querySelector('.window-body');
    body.innerHTML = '';
    body.appendChild(content);
  }

  setFooter(windowId, footerContent) {
    const record = this.windows.get(windowId);
    if (!record) return;
    const footer = record.node.querySelector('.window-footer');
    footer.innerHTML = '';
    if (typeof footerContent === 'string') {
      footer.textContent = footerContent;
    } else {
      footer.appendChild(footerContent);
    }
  }

  focusWindow(windowId) {
    const record = this.windows.get(windowId);
    if (!record) return;
    for (const [, win] of this.windows) {
      win.node.classList.remove('focused');
    }
    record.node.classList.add('focused');
    record.node.style.zIndex = `${++this.zIndex}`;
    this.activeWindowId = windowId;
    this.eventBus.emit('window:focused', record);
  }

  closeWindow(windowId) {
    const record = this.windows.get(windowId);
    if (!record) return;
    record.node.remove();
    this.windows.delete(windowId);
    if (this.activeWindowId === windowId) {
      this.activeWindowId = null;
    }
    this.eventBus.emit('window:closed', record);
  }

  minimizeWindow(windowId) {
    const record = this.windows.get(windowId);
    if (!record) return;
    record.node.classList.add('hidden');
    this.eventBus.emit('window:minimized', record);
  }

  restoreWindow(windowId) {
    const record = this.windows.get(windowId);
    if (!record) return;
    record.node.classList.remove('hidden');
    this.focusWindow(windowId);
  }

  toggleMaximize(windowId) {
    const record = this.windows.get(windowId);
    if (!record) return;
    if (record.isMaximized) {
      this.restoreWindowSize(record);
    } else {
      this.maximizeWindow(record);
    }
  }

  maximizeWindow(record) {
    const rect = record.node.getBoundingClientRect();
    record.previousRect = {
      left: rect.left - this.desktopBounds.left,
      top: rect.top - this.desktopBounds.top,
      width: rect.width,
      height: rect.height,
    };
    record.node.style.left = '0px';
    record.node.style.top = '0px';
    record.node.style.width = '100%';
    record.node.style.height = '100%';
    record.node.style.borderRadius = '0';
    record.node.classList.add('maximized');
    record.isMaximized = true;
    this.eventBus.emit('window:maximized', record);
  }

  restoreWindowSize(record) {
    if (!record.previousRect) return;
    const { left, top, width, height } = record.previousRect;
    record.node.style.left = `${left}px`;
    record.node.style.top = `${top}px`;
    record.node.style.width = `${width}px`;
    record.node.style.height = `${height}px`;
    record.node.style.borderRadius = '';
    record.node.classList.remove('maximized');
    record.isMaximized = false;
    this.eventBus.emit('window:restored', record);
  }

  setupControls(node, windowId) {
    node.addEventListener('mousedown', () => this.focusWindow(windowId));
    node.querySelector('[data-action="close"]').addEventListener('click', e => {
      e.stopPropagation();
      this.closeWindow(windowId);
    });
    node.querySelector('[data-action="minimize"]').addEventListener('click', e => {
      e.stopPropagation();
      this.minimizeWindow(windowId);
    });
    node.querySelector('[data-action="maximize"]').addEventListener('click', e => {
      e.stopPropagation();
      this.toggleMaximize(windowId);
    });
  }

  makeDraggable(node, windowId) {
    const header = node.querySelector('.window-header');
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;
    let isDragging = false;

    const onMouseMove = event => {
      if (!isDragging) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      let nextLeft = initialLeft + dx;
      let nextTop = initialTop + dy;

      nextLeft = Math.max(0, Math.min(nextLeft, this.desktopArea.clientWidth - node.offsetWidth));
      nextTop = Math.max(0, Math.min(nextTop, this.desktopArea.clientHeight - node.offsetHeight));

      node.style.left = `${nextLeft}px`;
      node.style.top = `${nextTop}px`;
      if (nextTop <= SNAP_THRESHOLD) {
        node.classList.add('snap-top');
      } else {
        node.classList.remove('snap-top');
      }
    };

    const onMouseUp = () => {
      if (!isDragging) return;
      isDragging = false;
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      node.classList.remove('dragging');
      if (node.classList.contains('snap-top')) {
        node.classList.remove('snap-top');
        this.toggleMaximize(windowId);
      }
    };

    header.addEventListener('mousedown', event => {
      if (event.target.closest('.control')) return;
      this.focusWindow(windowId);
      if (this.windows.get(windowId)?.isMaximized) {
        this.restoreWindowSize(this.windows.get(windowId));
      }

      isDragging = true;
      startX = event.clientX;
      startY = event.clientY;
      initialLeft = node.offsetLeft;
      initialTop = node.offsetTop;
      node.classList.add('dragging');

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });
  }
}
