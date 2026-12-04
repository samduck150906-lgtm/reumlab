(function () {
  'use strict';
  var root = document.documentElement, key = 'reumlab-theme', current = 'system';
  var supported = window.CSS && CSS.supports('color', 'light-dark(white,black)');
  try { var saved = localStorage.getItem(key); if (['system','light','dark'].indexOf(saved) >= 0) current = saved; } catch (_) {}
  function apply(mode) {
    current = mode;
    if (mode === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', mode);
    window.dispatchEvent(new Event('reumlab-theme-change'));
  }
  if (supported) apply(current);
  function ready() {
    if (!supported || document.querySelector('.theme-control')) return;
    var en = root.lang.indexOf('en') === 0;
    var title = en ? 'Appearance' : '화면 테마';
    var labels = en ? ['System','Light','Dark'] : ['기기 설정','라이트','다크'];
    var modes = ['system','light','dark'];
    var shell = document.createElement('aside'); shell.className = 'theme-control'; shell.setAttribute('aria-label',title); shell.setAttribute('data-nosnippet','');
    var toggle = document.createElement('button'); toggle.type='button'; toggle.className='theme-control__toggle'; toggle.textContent=title; toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-controls','reumlab-theme-panel');
    var panel = document.createElement('div'); panel.id='reumlab-theme-panel'; panel.className='theme-control__panel'; panel.hidden=true; panel.setAttribute('role','group'); panel.setAttribute('aria-label',title);
    var buttons=[];
    modes.forEach(function (mode,i) {
      var b=document.createElement('button'); b.type='button'; b.textContent=labels[i]; b.setAttribute('aria-pressed',String(mode===current));
      b.addEventListener('click',function () { apply(mode); try { localStorage.setItem(key,mode); } catch (_) {} buttons.forEach(function (item,j) { item.setAttribute('aria-pressed',String(modes[j]===mode)); }); panel.hidden=true; toggle.setAttribute('aria-expanded','false'); toggle.focus(); });
      buttons.push(b); panel.appendChild(b);
    });
    function close() { panel.hidden=true; toggle.setAttribute('aria-expanded','false'); }
    toggle.addEventListener('click',function () { panel.hidden=!panel.hidden; toggle.setAttribute('aria-expanded',String(!panel.hidden)); if(!panel.hidden) buttons[modes.indexOf(current)].focus(); });
    shell.addEventListener('keydown',function (e) { if(e.key==='Escape'&&!panel.hidden) { close(); toggle.focus(); } });
    document.addEventListener('pointerdown',function (e) { if(!shell.contains(e.target)) close(); });
    shell.appendChild(toggle); shell.appendChild(panel); document.body.appendChild(shell);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();
