const BUTTONS = [
  ['AC', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
];

const OPERATORS = new Set(['÷', '×', '−', '+']);

const normalizeInput = tokens =>
  tokens
    .replace(/÷/g, '/')
    .replace(/×/g, '*')
    .replace(/−/g, '-');

const calculate = expression => {
  const safeExpr = normalizeInput(expression);
  if (!safeExpr) return '0';
  try {
    const result = Function(`'use strict'; return (${safeExpr})`)();
    if (Number.isFinite(result)) {
      return Number(result.toFixed(6)).toString();
    }
    return 'Error';
  } catch {
    return 'Error';
  }
};

export const calculatorApp = {
  id: 'calculator',
  meta: {
    id: 'calculator',
    title: 'Calculator',
    icon: { type: 'emoji', symbol: '🧮' },
    description: 'Perform quick calculations with macOS styling',
  },
  createContent({ eventBus }) {
    let current = '';
    let overwrite = false;

    const root = document.createElement('section');
    root.className = 'calculator';

    const display = document.createElement('div');
    display.className = 'calculator-display';
    display.textContent = '0';

    const keypad = document.createElement('div');
    keypad.className = 'calculator-keys';

    BUTTONS.forEach(row => {
      const rowNode = document.createElement('div');
      rowNode.className = 'calculator-row';
      row.forEach(label => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button calculator-key';
        button.dataset.key = label;
        button.textContent = label;
        if (label === '0') {
          button.classList.add('double');
        }
        button.addEventListener('click', () => handleInput(label));
        rowNode.appendChild(button);
      });
      keypad.appendChild(rowNode);
    });

    root.appendChild(display);
    root.appendChild(keypad);

    const updateDisplay = value => {
      display.textContent = value;
    };

    const handleInput = key => {
      if (key === 'AC') {
        current = '';
        updateDisplay('0');
        return;
      }

      if (key === '±') {
        if (!current) return;
        if (current.startsWith('-')) {
          current = current.slice(1);
        } else {
          current = `-${current}`;
        }
        updateDisplay(current);
        return;
      }

      if (key === '=') {
        current = calculate(current);
        updateDisplay(current);
        overwrite = true;
        eventBus.emit('notification:push', `Result copied: ${current}`);
        navigator.clipboard?.writeText(current).catch(() => {});
        return;
      }

      if (key === '%') {
        if (!current) return;
        current = calculate(`${current}/100`);
        updateDisplay(current);
        overwrite = true;
        return;
      }

      if (OPERATORS.has(key)) {
        overwrite = false;
        if (!current && key !== '-') return;
        const last = current.at(-1);
        if (OPERATORS.has(last)) {
          current = current.slice(0, -1) + key;
        } else {
          current += key;
        }
        updateDisplay(current);
        return;
      }

      if (overwrite) {
        current = '';
        overwrite = false;
      }

      if (key === '.') {
        const segments = current.split(/[÷×−+]/);
        const segment = segments.at(-1);
        if (segment?.includes('.')) return;
      }

      current += key;
      updateDisplay(current);
    };

    return {
      root,
      footer: 'Performs floating point calculations with clipboard support',
    };
  },
};
