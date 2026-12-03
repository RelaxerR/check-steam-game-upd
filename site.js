(() => {
  'use strict';
  const config = window.WIPE_CONFIG || {};
  const gathering = Date.parse(config.gatheringAt);
  const bootcamp = Date.parse(config.bootcampAt);
  const byId = id => document.getElementById(id);
  const toast = message => {
    byId('toast').textContent = message;
    byId('toast').classList.add('visible');
    clearTimeout(toast.timeout);
    toast.timeout = setTimeout(() => byId('toast').classList.remove('visible'), 3500);
  };
  const copy = async (text, message) => {
    try { await navigator.clipboard.writeText(text); toast(message); }
    catch { window.prompt('Скопируй текст:', text); }
  };
  const zone = 'Etc/GMT-4';
  const formatter = options => new Intl.DateTimeFormat('ru-RU', { timeZone: zone, ...options });
  const timeFormat = formatter({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const clockFormat = formatter({ hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const dateFormat = formatter({ day: 'numeric', month: 'long' });
  const shortDateFormat = formatter({ day: '2-digit', month: '2-digit' });
  const validDates = Number.isFinite(gathering) && Number.isFinite(bootcamp) && bootcamp > gathering;
  if (validDates) {
    byId('gathering-date').textContent = `${dateFormat.format(gathering).toUpperCase()} / ОНЛАЙН`;
    byId('bootcamp-date').textContent = `${dateFormat.format(bootcamp).toUpperCase()} / У ЛЁВЫ`;
    byId('gathering-time').textContent = timeFormat.format(gathering);
    byId('bootcamp-time').textContent = `≈${timeFormat.format(bootcamp)}`;
    byId('pass-arrival').textContent = `${shortDateFormat.format(bootcamp)} / ≈${timeFormat.format(bootcamp)}`;
  } else {
    byId('countdown-label').textContent = 'РАСПИСАНИЕ ПОТЕРЯЛОСЬ';
    byId('timer-note').textContent = 'Уточни время у картеля.';
    byId('download-pass').disabled = true;
  }
  const tick = () => {
    const now = Date.now();
    byId('now').textContent = clockFormat.format(now);
    if (!validDates) return;
    const assembled = now >= gathering;
    const arrived = now >= bootcamp;
    const target = assembled ? bootcamp : gathering;
    const remaining = Math.max(0, Math.ceil((target - now) / 1000));
    byId('hours').textContent = String(Math.floor(remaining / 3600)).padStart(2, '0');
    byId('minutes').textContent = String(Math.floor(remaining / 60) % 60).padStart(2, '0');
    byId('seconds').textContent = String(remaining % 60).padStart(2, '0');
    byId('countdown-label').textContent = arrived ? 'ЛЁВА, ВСТРЕЧАЙ ДЕСАНТ.' : assembled ? 'ДО ДЕСАНТА К ЛЁВЕ' : 'ДО ВЕЧЕРНЕГО СБОРА';
    byId('timer').setAttribute('aria-label', arrived ? 'Время запланированного заезда наступило' : assembled ? 'Время до ориентировочного заезда к Лёве' : 'Время до вечернего сбора');
    byId('phase').textContent = arrived ? 'ЗАЕЗД ПО РАСПИСАНИЮ' : assembled ? 'ВРЕМЯ СБОРА УЖЕ НАСТУПИЛО' : 'ГОТОВИМ ГОЛОСОВЫЕ СВЯЗКИ';
    byId('timer-note').textContent = arrived ? 'Ориентировочное время заезда наступило. Напиши Лёве — таймер за вас не доедет.' : assembled ? 'Сегодня — в голосе. Следующая остановка — Лёвина хата.' : 'Последние часы нормальной жизни. Пользуйся.';
    byId('gathering-card').classList.toggle('passed', assembled);
    byId('gathering-card').classList.toggle('active', !assembled);
    byId('bootcamp-card').classList.toggle('active', assembled && !arrived);
    byId('bootcamp-card').classList.toggle('passed', arrived);
    byId('gathering-status').textContent = assembled ? 'ВРЕМЯ СБОРА НАСТУПИЛО' : 'ЯВКА КРАЙНЕ ЖЕЛАТЕЛЬНА';
    byId('bootcamp-status').textContent = arrived ? 'ПРОВЕРЬ, ЖДЁТ ЛИ ЛЁВА' : 'ЗАЕЗД ОРИЕНТИРОВОЧНЫЙ';
  };
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  // Each guest has their own checklist; no invented global online counter.
  const checkboxes = [...document.querySelectorAll('[data-ready]')];
  const storageKey = `sk-readiness:${config.gatheringAt}`;
  let saved = [];
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(value)) saved = value.filter(item => typeof item === 'string');
  } catch { /* The checklist also works when browser storage is unavailable. */ }
  checkboxes.forEach(input => { input.checked = saved.includes(input.dataset.ready); });
  const verdicts = [
    'Готов только морально. И то нет.',
    'Начало положено. Осталось собрать человека.',
    'Уже лучше, чем «щас, пять минут».',
    'Три из пяти. Почти дееспособен.',
    'Остался один пункт. Не сливай катку до старта.',
    'ДОПУСК ВЫДАН. ЛЁВА, ПРЯЧЬ ПОДУШКИ.'
  ];
  const updateReadiness = () => {
    const checked = checkboxes.filter(input => input.checked);
    byId('ready-count').textContent = String(checked.length);
    byId('readiness-verdict').textContent = verdicts[checked.length];
    try { localStorage.setItem(storageKey, JSON.stringify(checked.map(input => input.dataset.ready))); }
    catch { /* Optional persistence, never block an interaction. */ }
  };
  checkboxes.forEach(input => input.addEventListener('change', updateReadiness));
  updateReadiness();

  const alibis = [
    'Я у Лёвы. У нас выездное совещание по вопросам отсутствия сна.',
    'Уехал на курорт. Вместо моря — сера. Вместо завтрака — рейд.',
    'Мы обсуждаем цифровую недвижимость. Нашу опять отжали.',
    'Это не тусовка. Это семинар «Как потерять всё и начать с камня».',
    'Всё нормально. Я в санатории. Тихий час отменили единогласно.',
    'Лёва попросил помочь с компьютером. Помощь затянулась на вайп.',
    'На связи буду позже. Сейчас идёт коллективное снижение самооценки.',
    'Я не пропал. Я прохожу стажировку на должность соседа Лёвы.',
    'У нас тимбилдинг. Командный дух есть. Режима дня больше нет.',
    'План был на пару часов. Потом кто-то сказал «последний заход».'
  ];
  let alibiIndex = 0;
  byId('new-alibi').addEventListener('click', () => {
    const choices = alibis.map((_, index) => index).filter(index => index !== alibiIndex);
    alibiIndex = choices[Math.floor(Math.random() * choices.length)];
    byId('alibi-text').textContent = alibis[alibiIndex];
  });
  byId('copy-alibi').addEventListener('click', () => copy(byId('alibi-text').textContent, 'Легенда скопирована. Держись уверенно.'));
  byId('copy-link').addEventListener('click', () => copy(location.href, 'Ссылка скопирована. Лёва пока не в курсе масштабов.'));
  const expansions = ['СЕМЬ ЧЕЛОВЕК. ОДИН КАРТЕЛЬ.', 'САНАТОРИЙ КАРТЕЛЯ.', 'СОН? КАКОЙ СОН?', 'СОСЕДИ КРЕПИТЕСЬ.', 'СОВЕЩАНИЕ КРУГЛОСУТОЧНО.', 'СПЕРМА КАРТЕЛЬ. КЛАССИКА.'];
  let expansionIndex = 0;
  byId('clan-tag').addEventListener('click', () => {
    expansionIndex = (expansionIndex + 1) % expansions.length;
    byId('clan-expansion').textContent = expansions[expansionIndex];
  });

  byId('download-pass').addEventListener('click', () => {
    if (!validDates) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1000; canvas.height = 1280;
    const ctx = canvas.getContext('2d');
    if (!ctx) { toast('Путёвка не создалась. Но Лёва всё равно ждёт.'); return; }
    ctx.fillStyle = '#e4f04c'; ctx.fillRect(0, 0, 1000, 1280);
    ctx.fillStyle = '#171a13';
    for (let x = -30; x < 1060; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 30, 0); ctx.lineTo(x, 30); ctx.lineTo(x - 30, 30); ctx.fill(); }
    ctx.font = 'bold 22px monospace'; ctx.fillText('[СК] СПЕРМА КАРТЕЛЬ / ЗИМНИЙ ЗАЕЗД', 65, 100);
    ctx.fillRect(65, 128, 870, 3);
    ctx.font = '120px Impact, sans-serif'; ctx.fillText('ЛЁВИН', 60, 280); ctx.fillText('БУТКЕМП', 60, 410);
    ctx.font = 'bold 27px monospace'; ctx.fillText('СТРОГОГО РЕЖИМА', 65, 475);
    ctx.font = 'bold 48px monospace'; ctx.fillText(`${shortDateFormat.format(bootcamp)} / ≈${timeFormat.format(bootcamp)}`, 65, 600);
    ctx.font = '25px monospace'; ctx.fillText('ИЖЕВСК / UTC+4', 65, 650);
    ctx.font = 'bold 27px monospace'; ctx.fillText('ЛОКАЦИЯ: У ЛЁВЫ. ТЫ ЗНАЕШЬ.', 65, 760);
    ctx.fillText('ТИХИЙ ЧАС: НЕ В ЭТОЙ ЖИЗНИ.', 65, 820);
    ctx.fillText('ГДЕ УПАЛ — ТАМ И СПАВН.', 65, 880);
    ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(0, 950); ctx.lineTo(1000, 950); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '34px Impact, sans-serif'; ctx.fillText('ЗАЕЗЖАЕШЬ ЧЕЛОВЕКОМ.', 65, 1030); ctx.fillText('ВЫЕЗЖАЕШЬ С КИРКОЙ.', 65, 1080);
    ctx.strokeStyle = '#c74423'; ctx.lineWidth = 5; ctx.strokeRect(65, 1130, 870, 75);
    ctx.fillStyle = '#c74423'; ctx.font = 'bold 29px monospace'; ctx.fillText('СОН В СТОИМОСТЬ НЕ ВХОДИТ', 105, 1178);
    canvas.toBlob(blob => {
      if (!blob) { toast('Путёвка не создалась. Попробуй ещё раз.'); return; }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `sk-bootcamp-${config.bootcampAt.slice(0, 10)}.png`;
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast('Путёвка готова. Прописка — где упал.');
    }, 'image/png');
  });
  const video = byId('meme-video');
  const clips = Array.isArray(config.videos) ? config.videos : [];
  let previous = -1;
  let failures = 0;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let retryTimer;
  const nextVideo = (manual = false) => {
    clearTimeout(retryTimer);
    if (!clips.length) return;
    if (manual) failures = 0;
    const choices = clips.map((_, index) => index).filter(index => clips.length === 1 || index !== previous);
    previous = choices[Math.floor(Math.random() * choices.length)];
    const clip = clips[previous];
    video.src = clip.src;
    byId('meme-source').textContent = clip.name;
    byId('meme-source').href = clip.source;
    video.load();
    if (!paused) video.play().catch(() => {});
  };
  video.addEventListener('ended', () => nextVideo());
  video.addEventListener('loadeddata', () => { failures = 0; if (paused) video.pause(); });
  video.addEventListener('error', () => {
    failures += 1;
    // Keep a usable static background if all local files are unavailable.
    if (failures < clips.length) retryTimer = setTimeout(() => nextVideo(), 1000);
  });
  const pauseButton = byId('pause-video');
  const updatePauseButton = () => { pauseButton.textContent = paused ? 'ВКЛЮЧИТЬ ФОН' : 'ПАУЗА ФОНА'; pauseButton.setAttribute('aria-pressed', String(paused)); };
  updatePauseButton();
  if (paused) video.autoplay = false;
  nextVideo();
  byId('next-meme').addEventListener('click', () => nextVideo(true));
  pauseButton.addEventListener('click', () => { paused = !paused; if (paused) video.pause(); else video.play().catch(() => toast('Браузер не смог включить фон. Попробуй другой мем.')); updatePauseButton(); });

  const music = byId('music');
  music.volume = 0.35;
  byId('music-button').addEventListener('click', async () => {
    if (!music.paused) music.pause();
    else { try { await music.play(); } catch { toast('Не удалось включить фонк. Проверь звук в браузере.'); } }
    byId('music-button').textContent = music.paused ? 'ФОНК: ВЫКЛ' : 'ФОНК: ВКЛ';
    byId('music-button').setAttribute('aria-pressed', String(!music.paused));
  });
})();
