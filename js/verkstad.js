// Spelverkstaden: barnet chattar fram spel, provspelar, ångrar och skickar till en förälder.
window.Verkstad = (() => {
  let spel = null, bas = null, bygger = false; // spel = öppet spel från servern, bas = spel som ska byggas om
  const STATUS = { utkast: 'Utkast. Skicka det till en förälder när du är nöjd.', vantar: 'Väntar på att en förälder ska titta.', godkant: 'Godkänt! Spelet finns i ditt spelhus.', nekat: 'En förälder vill att du ändrar något.' };
  const KORT = { utkast: 'Utkast', vantar: 'Väntar på en förälder', godkant: 'Godkänt', nekat: 'Behöver ändras' };
  const stenar = n => { $('#stenar').textContent = `${n} byggstenar`; $('#stenar').classList.toggle('slut', n < 1); };
  function bubbla(vem, text) { const b = el('p', { className: 'bubbla ' + vem }, text); $('#logg').append(b); b.scrollIntoView({ block: 'end' }); return b; }

  async function oppna() { visa('verkstad'); await lista(); }
  async function lista() {
    spel = bas = null; $('#vlista').hidden = false; $('#vchatt').hidden = true; $('#vtitel').textContent = 'Spelverkstaden';
    await hamtaLage(); stenar(lage.byggstenar); lage.mina = lage.mina.filter(m => !/^(bana|musikal|rum)-/.test(m.id)); // de chattarna hör till skidspelet, Ane och musikalen och Underverkens gåtor
    const om = [...egnaStartspel().filter(s => s.byggom).map(s => ({ ...s, start: true })), ...lage.spel];
    $('#vlista').replaceChildren(
      el('button', { className: 'knapp stor', onclick: () => nytt() }, 'Bygg ett nytt spel'),
      ...(lage.mina.length ? [el('h2', {}, 'Mina spel'), el('ul', { className: 'lista' }, lage.mina.map(m => el('li', {}, el('button', { className: 'listknapp', onclick: () => oppnaSpel(m.id).catch(visaFel) }, el('span', { className: 'emo' }, m.emoji), el('span', {}, el('strong', {}, m.titel), el('small', {}, m.upptagen ? 'Byggs just nu' : KORT[m.status])))))) ] : []),
      ...(om.length ? [el('h2', {}, 'Bygg om ett spel'), el('p', {}, 'Du får en egen kopia. Originalet ändras inte.'), el('ul', { className: 'lista' }, om.map(s => el('li', {}, el('button', { className: 'listknapp', onclick: () => nytt(s) }, el('span', { className: 'emo' }, s.emoji), el('span', {}, el('strong', {}, s.titel), s.start || s.mitt ? null : el('small', {}, `Från ${s.av}`))))))] : []));
  }
  function chattvy() { $('#vlista').hidden = true; $('#vchatt').hidden = false; $('#logg').replaceChildren(); }
  function nytt(b = null) {
    spel = null; bas = b; chattvy(); $('#vtitel').textContent = b ? `Bygg om ${b.titel}` : 'Nytt spel'; $('#verktyg').replaceChildren(); $('#vstatus').textContent = '';
    bubbla('claude', b ? `Hej! Jag är Spelbyggaren, en AI. Vad vill du ändra i ${b.titel}?` : 'Hej! Jag är Spelbyggaren, en AI. Vilken värld ska spelet utspela sig i, vad ska man göra och hur ska det se ut?'); $('#onskan').focus();
  }
  async function oppnaSpel(id) {
    spel = await anrop('mittSpel', { spel: id }, token); bas = null; chattvy(); spel.chatt.forEach(c => bubbla(c.vem, c.text)); ritaVerktyg();
    if (spel.upptagen && !bygger) vantaKlart(id);
  }
  function ritaVerktyg() {
    $('#vtitel').textContent = `${spel.emoji} ${spel.titel}`; stenar(spel.byggstenar);
    $('#vstatus').textContent = spel.upptagen ? 'Bygger …' : !spel.v ? '' : STATUS[spel.status] + (spel.svar ? ` ”${spel.svar}”` : '');
    const k = (t, f, c = '') => el('button', { className: 'knapp ' + c, disabled: spel.upptagen, onclick: () => Promise.resolve(f()).catch(visaFel) }, t);
    $('#verktyg').replaceChildren(...(spel.v ? [
      lage.provspela || spel.godkandV === spel.v ? k('Provspela', () => spela({ id: spel.id, titel: spel.titel }, true)) : null,
      spel.angra ? k('Ångra', async () => { await anrop('angra', { spel: spel.id }, token); await oppnaSpel(spel.id); }, 'svag') : null,
      spel.status === 'utkast' || spel.status === 'nekat' ? k('Skicka till en förälder', async () => { await anrop('skicka', { spel: spel.id }, token); await oppnaSpel(spel.id); }, 'svag') : null,
      spel.godkandV && lage.syskon ? k(spel.delad ? 'Sluta dela' : 'Dela med syskon', async () => { await anrop('dela', { spel: spel.id, ja: !spel.delad }, token); await oppnaSpel(spel.id); }, 'svag') : null,
    ].filter(Boolean) : []));
  }
  /** Om uppkopplingen bryts fortsätter bygget på servern. Då frågar vi tills det är klart. */
  async function vantaKlart(id) {
    for (let i = 0; i < 120 && spel?.id === id; i++) { await new Promise(r => setTimeout(r, 5000)); try { const s = await anrop('mittSpel', { spel: id }, token); if (!s.upptagen) { if (spel?.id === id) await oppnaSpel(id); return; } } catch {} }
  }
  async function onska(text) {
    if (bygger) return; bygger = true; $('#byggknapp').disabled = true; for (const b of $('#verktyg').children) b.disabled = true;
    const denna = $('#logg'); bubbla('barn', text); const v = bubbla('claude jobbar', 'Läser din idé …'); let id = spel?.id, klar = null, startat = false;
    const min = () => denna.contains(v);
    try {
      const svar = await fetch(PORTALEN.api, { method: 'POST', body: JSON.stringify({ gor: 'onska', token, text, spel: spel?.id || '', bas: bas?.id || '' }) });
      if (!svar.ok) throw new PortalFel((await svar.json()).fel); startat = true;
      const las = svar.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '';
      for (;;) {
        const { done, value } = await las.read(); if (done) break; buf += value; let p;
        while ((p = buf.indexOf('\n')) >= 0) {
          const rad = buf.slice(0, p).trim(); buf = buf.slice(p + 1); if (!rad) continue; const j = JSON.parse(rad); if (j.spel) id = j.spel; if (j.klar) klar = j;
          else v.textContent = j.steg === 'bygger' ? `Bygger … ${Math.round(j.tecken / 30)} rader kod` : j.steg === 'granskar' ? 'Kontrollerar spelet …' : 'Tänker …';
        }
      }
    } catch (e) { if (!startat) { bygger = false; $('#byggknapp').disabled = false; v.remove(); if (spel && min()) ritaVerktyg(); $('#onskan').value ||= text; return visaFel(e instanceof PortalFel ? e : new PortalFel('Får ingen kontakt med servern. Försök igen.')); } }
    bygger = false; $('#byggknapp').disabled = false; if (!id || !min()) return;
    await oppnaSpel(id).catch(visaFel);
  }
  $('#verkstadsdorr').onclick = () => oppna().catch(visaFel);
  $('#vtillbaka').onclick = async () => { if (!$('#vchatt').hidden) return lista().catch(visaFel); await uppdatera().catch(() => {}); visa('portal'); };
  $('#onskeform').onsubmit = e => { e.preventDefault(); const t = $('#onskan').value.trim(); if (!t || bygger) return; $('#onskan').value = ''; onska(t); };
  $('#onskan').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(hover:hover)').matches) { e.preventDefault(); $('#onskeform').requestSubmit(); } };
  $('#storknapp').onclick = async () => { const t = $('#onskan').value.trim(); if (t.length < 5) return ruta('Beskriv först', 'Skriv din stora idé i rutan och tryck sedan här igen.'); try { await anrop('storOnskan', { text: t }, token); $('#onskan').value = ''; ruta('Skickat!', 'Din idé ligger nu i förälderns önskelista.'); } catch (e) { visaFel(e); } };
  return { efterProv(fel) {
    if (!spel) return; oppnaSpel(spel.id).then(() => { if (fel) { const b = bubbla('claude', 'Det blev ett fel i spelet när du provade. Ska jag laga det?'); b.append(' ', el('button', { className: 'knapp', onclick: () => { b.remove(); onska(`Laga spelet. Det här felet kom när jag spelade: ${fel}`); } }, 'Laga')); } }).catch(visaFel);
  } };
})();
