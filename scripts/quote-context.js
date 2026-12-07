// The entry path is separate from first-touch attribution retained by the existing form.
(function () {
  const card = document.getElementById('quote-form');
  if (!card) return;
  const slug = new URLSearchParams(location.search).get('quote');
  const names = new Map([['party-room', '파티룸'], ['cooking-class', '쿠킹클래스']]);
  if (!names.has(slug)) return;
  const industry = names.get(slug);
  const form = card.querySelector('form[name="main-apply"]');
  card.querySelector('.af-title').textContent = industry + ' 앱 제작 견적 문의';
  form.elements.namedItem('서비스유형').value = '모바일 앱 (Flutter)';
  form.elements.namedItem('industry').value = industry;
  form.elements.namedItem('cta_location').value = '/app/' + slug + '/';
})();
