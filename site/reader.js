const story = document.querySelector('article');
const resize = document.querySelector('#size');
const start = document.querySelector('#start');

function setLarge(on) {
  resize.setAttribute('aria-pressed', String(on));
  story.classList.toggle('large', on);
}

resize?.addEventListener('click', () => {
  const large = !story.classList.contains('large');
  setLarge(large);
  try { localStorage.setItem('learn-llm:large', String(large)); } catch {}
});

window.addEventListener('pageshow', () => {
  try {
    if (story) {
      localStorage.setItem('learn-llm:story', story.dataset.number);
      setLarge(localStorage.getItem('learn-llm:large') === 'true');
    } else {
      const saved = localStorage.getItem('learn-llm:story');
      const entry = [...document.querySelectorAll('.entry')].find(a =>
        a.querySelector('.num').textContent === saved);
      if (entry) {
        start.href = entry.href;
        start.querySelector('span').textContent = Number(saved) + '화 이어 읽기';
      }
    }
  } catch {
    // Browsers may disallow storage. All navigation still works.
  }
});
