const randomWithin = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);

const createMetric = (label, value) => {
  const wrapper = document.createElement('div');
  const caption = document.createElement('div');
  caption.textContent = `${label}: ${value}%`;
  const bar = document.createElement('div');
  bar.className = 'metric-bar';
  const fill = document.createElement('span');
  fill.style.width = `${value}%`;
  bar.appendChild(fill);
  wrapper.append(caption, bar);
  return wrapper;
};

export const systemUtilitiesApp = {
  id: 'utilities',
  meta: {
    id: 'utilities',
    title: 'System Utilities',
    icon: { type: 'emoji', symbol: '🛠️' },
    description: 'Monitor system metrics and tweak preferences',
  },
  createContent({ eventBus }) {
    const root = document.createElement('section');
    root.className = 'system-utilities';

    const statusCard = document.createElement('article');
    statusCard.className = 'utility-card';
    statusCard.innerHTML = `
      <h3>Performance Overview</h3>
      <p>Live metrics from simulated WebOS environment</p>
    `;

    const metrics = document.createElement('div');
    metrics.className = 'status-indicators';

    const renderMetrics = () => {
      metrics.innerHTML = '';
      metrics.append(
        createMetric('CPU', randomWithin(12, 68)),
        createMetric('Memory', randomWithin(24, 78)),
        createMetric('Disk', randomWithin(8, 42))
      );
    };
    renderMetrics();
    statusCard.appendChild(metrics);

    const togglesCard = document.createElement('article');
    togglesCard.className = 'utility-card';
    togglesCard.innerHTML = `<h3>Preferences</h3>`;

    const toggles = document.createElement('div');
    toggles.className = 'status-indicators';

    const darkModeToggle = document.createElement('label');
    darkModeToggle.className = 'toggle';
    darkModeToggle.innerHTML = `Dark mode <input type="checkbox" checked />`;
    darkModeToggle.querySelector('input').addEventListener('change', () => {
      eventBus.emit('ui:toggle-theme');
    });

    const notificationsToggle = document.createElement('label');
    notificationsToggle.className = 'toggle';
    notificationsToggle.innerHTML = `Focus mode <input type="checkbox" />`;
    notificationsToggle.querySelector('input').addEventListener('change', event => {
      const enabled = event.target.checked;
      eventBus.emit(
        'notification:push',
        enabled ? 'Focus mode enabled' : 'Focus mode disabled'
      );
    });

    toggles.append(darkModeToggle, notificationsToggle);
    togglesCard.appendChild(toggles);

    const systemInfoCard = document.createElement('article');
    systemInfoCard.className = 'utility-card';
    systemInfoCard.innerHTML = `
      <h3>System Overview</h3>
      <div class="status-indicators">
        <div>Device Name: WebOS Virtual Mac</div>
        <div>Version: 1.0.0</div>
        <div>Memory: 16 GB</div>
        <div>Storage: 512 GB SSD</div>
      </div>
      <button class="button primary" type="button">Run Maintenance</button>
    `;
    systemInfoCard.querySelector('button').addEventListener('click', () => {
      eventBus.emit('notification:push', 'Maintenance run completed successfully');
      renderMetrics();
    });

    root.append(statusCard, togglesCard, systemInfoCard);

    return {
      root,
      footer: 'Utilities · Manage preferences and monitor performance',
    };
  },
};
