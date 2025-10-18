export class NotificationCenter {
  constructor({ root }) {
    this.root = root;
  }

  push(message) {
    if (!message) return;
    this.root.classList.add('visible');
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    this.root.appendChild(notification);
    setTimeout(() => {
      notification.remove();
      if (!this.root.children.length) {
        this.root.classList.remove('visible');
      }
    }, 4000);
  }
}
