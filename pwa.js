(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const fields = ['role','sales','plan','acq','qr','day','base','work','done','expected','turn','mp'];
  const storageKey = 'moya-zp:inputs:v1';
  const storageFailed = () => {
    byId('device-storage').textContent = 'На этом устройстве браузер не разрешил сохранять данные.';
  };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && typeof saved === 'object') {
      for (const id of fields) {
        if (typeof saved[id] !== 'string') continue;
        if (id === 'role' && !['seller','manager'].includes(saved[id])) continue;
        byId(id).value = saved[id];
      }
      byId('go').click();
    }
  } catch { storageFailed(); }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(fields.map(id => [id,byId(id).value]))));
    } catch { storageFailed(); }
  }
  for (const id of fields) {
    byId(id).addEventListener('input', save);
    byId(id).addEventListener('change', save);
  }
  byId('go').addEventListener('click', save);
  const button = byId('install-app');
  let promptEvent;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    button.hidden = false;
  });
  button.addEventListener('click', async () => {
    const event = promptEvent;
    promptEvent = undefined;
    button.hidden = true;
    if (event) {
      try { await event.prompt(); } catch { byId('install-help').open = true; }
    }
  });
  window.addEventListener('appinstalled', () => { button.hidden = true; promptEvent = undefined; });
  const note = byId('offline-state');
  if ('serviceWorker' in navigator && window.isSecureContext) {
    const show = () => {
      note.textContent = navigator.onLine ? 'Готово к работе без интернета.' : 'Сейчас без интернета. Калькулятор работает.';
    };
    navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
      show();
      window.addEventListener('online', show);
      window.addEventListener('offline', show);
    }).catch(() => { note.textContent = 'Не удалось подготовить работу без интернета.'; });
  } else {
    note.textContent = 'Для установки и работы без интернета открой HTTPS-ссылку.';
  }
})();
