// 声音：全部现场合成，不用音频文件。GS.merge(级别) 合成、GS.sell(是否大单) 交货……；GS.volume 音效音量，GS.music 音乐音量，GS.wake() 在手指碰屏幕时调用，GS.rest(是否切到后台)
(function (g) {
  const GS = {}; let ac, out, echo, vol, lv = 70, ml = 70;
  // 音量 0~100：70 是原来的大小，100 大约响一倍。iPhone 上网页改不了手机音量，只能改自己的
  GS.volume = v => { lv = Math.max(0, Math.min(100, v)); if (vol) vol.gain.setTargetAtTime(Math.pow(lv / 70, 1.35), ac.currentTime, .015); };
  const mg = () => want * 1.4 * Math.pow(ml / 70, 1.35); GS.music = v => { ml = Math.max(0, Math.min(100, v)); if (mus) mus.gain.setTargetAtTime(mg(), ac.currentTime, .03) }; // 音乐自己一条路，不跟音效的音量
  // iPhone 只认「抬手」那一下才准出声，所以按下、抬起、点击都要叫一次 wake
  GS.use = c => {
    ac = c; const z = c.createDynamicsCompressor(); z.threshold.value = -14; z.ratio.value = 5; z.attack.value = .002; z.release.value = .12;
    out = c.createGain(); out.gain.value = .95; vol = c.createGain(); vol.gain.value = Math.pow(lv / 70, 1.35);
    const top = c.createDynamicsCompressor(); top.threshold.value = -3; top.knee.value = 0; top.ratio.value = 20; top.attack.value = .001; top.release.value = .08; out.connect(z).connect(vol).connect(top).connect(c.destination); // 最后一道防止开大了破音
    mus = c.createGain(); mus.gain.value = mg(); mus.connect(top);
    echo = c.createGain(); echo.gain.value = .22; const d = c.createDelay(.5), f = c.createBiquadFilter(), k = c.createGain(); d.delayTime.value = .11; f.type = 'lowpass'; f.frequency.value = 3200; k.gain.value = .32; // 一点点回声，听起来像在屋子里
    echo.connect(d).connect(f).connect(out); f.connect(k).connect(d);
  };
  // 背景音乐：木琴主旋律、低音、轻拨和弦，A A' B A 四段八小节，随机漏几个音，每一遍不完全一样。走单独的 mus，不经过音效的压缩
  let mus, want = 0, timer = 0, bar = 0, next = 0; const BEAT = .64, MID = { c: 72, d: 74, e: 76, f: 77, g: 79, a: 81, b: 83, C: 84, D: 86, E: 88 }, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const CH = { C: [48, 64, 67, 72], A: [45, 64, 69, 72], F: [41, 65, 69, 72], G: [43, 62, 67, 71], D: [50, 65, 69, 74], E: [40, 64, 67, 71] };
  const PA = 'e.g.a.g. e...c.d. f.a.C.a. g...d... e.g.a.g. C...a.g.', SONG = [['CAFGCADG', PA + ' f.e.d.e. d.......'], ['CAFGCAGC', PA + ' f.a.g.b. C.......'], ['FGEAFGCC', 'a.a.C.a. b.b.D.b. g.g.b.g. a...e... f.a.C.D. b.g.a.b. C...g.e. c.......'], ['CAFGCAGC', PA + ' f.a.g.b. C.......']];
  const tone = (f, s, t, v, type = 'sine') => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(.0001, s); a.gain.exponentialRampToValueAtTime(v, s + .012); a.gain.exponentialRampToValueAtTime(.0004, s + t); o.connect(a); a.connect(mus); o.start(s); o.stop(s + t + .03) };
  const playBar = (n, t) => {
    const round = Math.floor(n / 36), k = n % 36; if (k > 33) return; const bk = Math.min(k, 31), [ch, mel] = SONG[bk >> 3], c = CH[k > 31 ? 'C' : ch[bk & 7]]; // 每遍 32 小节，两小节收尾，再空两小节
    tone(hz(c[0]), t, 1.1, .16, 'triangle'); tone(hz(c[0] + 7), t + 2 * BEAT, .9, .1, 'triangle');
    for (const b of [1, 3]) c.slice(1).forEach((m, i) => tone(hz(m - 12), t + b * BEAT + i * .018, .5, .034, 'triangle'));
    if (k > 31 || round % 3 === 2 && bk >> 3 === 1) return; // 第三遍有一段只留伴奏
    [...mel.split(' ')[bk & 7]].forEach((x, i) => { if (!MID[x] || i && Math.random() < .1) return; const s = t + i * BEAT / 2 + (i & 1 ? .05 : 0), f = hz(MID[x] - (round & 1 ? 12 : 0)); tone(f, s, .75, .1); tone(f * 4, s, .16, .018) });
  };
  GS.song = (from, count, t) => { for (let i = 0; i < count; i++) playBar(from + i, t + i * BEAT * 4) };
  const pump = () => { if (!want || !ac || ac.state !== 'running') return; const t = ac.currentTime; if (next < t) next = t + .15; while (next < t + 1.4) { playBar(bar++, next); next += BEAT * 4 } };
  GS.bgm = on => { want = on ? 1 : 0; if (mus) mus.gain.setTargetAtTime(mg(), ac.currentTime, .12); if (want && !timer) { timer = setInterval(pump, 300) } else if (!want) { clearInterval(timer); timer = 0 } };
  // iPhone 的老毛病（WebKit 291892、283419、276016）：切到后台或来电以后，声音系统会显示 running 却不出声，resume 也叫不醒，只能重新建一个
  const nav = g.navigator || {}, IOS = !!nav.audioSession || /iP(hone|ad|od)/.test(nav.userAgent || ''); let stale = 0, tried = 0, mark = null, loud = 0;
  GS.canLoud = !!nav.audioSession; // 能不能选「手机静音时也出声」
  const sess = () => { try { if (nav.audioSession) nav.audioSession.type = loud ? 'playback' : 'ambient' } catch (e) { } };
  GS.loud = on => { if (loud !== (on ? 1 : 0)) { loud = on ? 1 : 0; stale = ac ? 1 : 0; sess() } };
  const build = () => { const old = ac; ac = null; sess(); GS.use(new (g.AudioContext || g.webkitAudioContext)()); stale = tried = next = 0; last = -9; mark = null; if (old) try { const p = old.close(); p && p.catch && p.catch(() => { }) } catch (e) { } };
  GS.wake = () => {
    try {
      const t = Date.now(), run = ac && ac.state === 'running';
      if (!ac || ac.state === 'closed' || stale || !run && tried && t - tried > 600 || run && mark && t - mark.t > 600 && ac.currentTime === mark.c) build(); // 没建过、去过后台、叫了没醒、时钟卡住
      if (ac.state !== 'running') { if (!tried) tried = t; const c = ac, p = c.resume(), up = () => { if (c === ac && c.state === 'running') tried = 0 }; up(); p && p.then && p.then(up, () => { }) } else { tried = 0; if (!mark || t - mark.t > 600) mark = { t, c: ac.currentTime } }
    } catch (e) { }
  };
  GS.rest = hide => { if (!ac) return; mark = null; tried = 0; try { if (hide) { if (IOS) stale = 1; const p = ac.suspend(); p && p.catch && p.catch(() => { }) } else { const p = ac.resume(); p && p.catch && p.catch(() => { }) } } catch (e) { } };
  const now = () => ac.currentTime, ok = () => ac && out && lv > 0;
  // 一个音：f 频率，to 滑到哪，v 音量，t 多长
  const osc = (f, { at = 0, t = .15, v = .2, type = 'sine', to, wet = 0 } = {}) => {
    const s = now() + at, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + t * .7);
    a.gain.setValueAtTime(.0001, s); a.gain.exponentialRampToValueAtTime(v, s + .004); a.gain.exponentialRampToValueAtTime(.0005, s + t); o.connect(a); a.connect(out); if (wet) a.connect(echo); o.start(s); o.stop(s + t + .03);
  };
  let nb; const hiss = ({ at = 0, t = .05, v = .2, f = 3000, q = 1, type = 'bandpass', to } = {}) => {
    if (!nb || nb.sampleRate !== ac.sampleRate) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = now() + at, n = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); n.buffer = nb; b.type = type; b.frequency.setValueAtTime(f, s); if (to) b.frequency.exponentialRampToValueAtTime(to, s + t); b.Q.value = q;
    a.gain.setValueAtTime(v, s); a.gain.exponentialRampToValueAtTime(.0005, s + t); n.connect(b).connect(a).connect(out); n.start(s, Math.random() * .5); n.stop(s + t + .02);
  };
  // 木琴：主音加一个很短的高泛音，敲下去脆，尾巴圆
  const mar = (f, at = 0, v = .3, t = .42) => { osc(f, { at, v, t, wet: 1 }); osc(f * 4, { at, v: v * .28, t: t * .28 }); osc(f * 9.2, { at, v: v * .07, t: .05 }); };
  const bell = (f, at = 0, v = .14, t = .7) => { osc(f, { at, v, t, wet: 1 }); osc(f * 2.76, { at, v: v * .4, t: t * .5 }); osc(f * 5.4, { at, v: v * .16, t: t * .25 }); };
  // 软铃：交货和做好时用，尖的泛音压得很低（用户嫌原来有点刺耳，2026-12-21）
  const soft = (f, at = 0, v = .14, t = .7) => { osc(f, { at, v, t, wet: 1 }); osc(f * 2, { at, v: v * .2, t: t * .5 }); osc(f * 2.76, { at, v: v * .1, t: t * .3 }); };
  const pop = (at = 0, v = .34, k = 1) => { osc(260 * k, { at, t: .085, v, to: 900 * k }); hiss({ at, t: .016, v: v * .5, f: 4200, q: .7 }); };
  const PENTA = [0, 2, 4, 7, 9], note = n => 523.25 * Math.pow(2, (PENTA[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12); // 五声音阶，怎么叠都好听
  let last = -9, combo = 0;
  // 合成：啵的一声，再跟三个往上走的木琴音。级别越高音越高；连着合成会一次比一次高，停 2.5 秒重来
  GS.merge = (l = 1) => {
    if (!ok()) return; combo = now() - last < 2.5 ? Math.min(6, combo + 1) : 0; last = now();
    const n = Math.min(10, Math.round((l - 1) * .8) + combo); pop(0, .36, 1 + Math.min(10, l) * .03);
    mar(note(n), .035, .3); mar(note(n + 2), .1, .27); mar(note(n + 4), .165, .3, .6);
    if (l >= 5) bell(note(n + 5) * 2, .24, .07); if (l >= 7) [6, 7, 9].forEach((x, i) => bell(note(n + x) * 1, .3 + i * .06, .07)); if (l >= 9) { [0, 2, 4, 5, 7].forEach((x, i) => mar(note(x + 3), .5 + i * .07, .2)); hiss({ at: .45, t: .7, v: .05, f: 7000, to: 11000, q: .8 }); }
  };
  // 交货：收银机「叮」、抽屉弹开、哗啦啦一把硬币；大单再加一段小号角
  const chink = (at, v = .07, k = 1) => { const f = (2300 + Math.random() * 1900) * k; osc(f, { at, t: .13, v, wet: 1 }); osc(f * 1.51, { at, t: .07, v: v * .6 }); };
  GS.sell = big => {
    if (!ok()) return; hiss({ t: .05, v: .14, f: 1300, q: .8 }); osc(190, { t: .07, v: .2, to: 110 }); soft(1568, .06, .19, .8); soft(1976, .13, .15, .8);
    for (let i = 0; i < (big ? 16 : 7); i++) chink(.24 + i * .045 + Math.random() * .02, .05 * (1 - i / 24), .72);
    if (big) [0, 2, 4, 5].forEach((x, i) => { const at = .32 + i * .11; mar(note(x), at, .28, .5); osc(note(x) / 2, { at, t: i === 3 ? .6 : .2, v: .07, type: 'triangle' }); });
  };
  GS.coin = () => { if (!ok()) return; for (let i = 0; i < 4; i++) chink(i * .06, .09); bell(1976, .05, .08, .4); };
  GS.tap = () => { if (!ok()) return; osc(620, { t: .05, v: .16, to: 480 }); hiss({ t: .012, v: .08, f: 3000 }); };
  GS.out = () => { if (!ok()) return; const k = .92 + Math.random() * .2; osc(230 * k, { t: .11, v: .32, to: 620 * k }); hiss({ t: .02, v: .07, f: 2500 }); }; // 材料箱吐出东西：咕嘟
  GS.put = () => { if (!ok()) return; osc(330, { t: .08, v: .26, to: 190 }); mar(note(2), .02, .14, .2); }; // 材料放上台子
  GS.ready = () => { if (!ok()) return; pop(0, .25); mar(note(2), .05, .25); mar(note(5), .13, .28, .5); }; // 材料凑齐
  GS.work = t => { // 开工：缝纫台和裁缝台是哒哒哒，别的台子是叮叮敲
    if (!ok()) return; if (t === 'S' || t === 'C') for (let i = 0; i < 10; i++) { const at = i * .055; hiss({ at, t: .022, v: .2, f: i % 2 ? 2600 : 1900, q: 1.6 }); osc(i % 2 ? 180 : 140, { at, t: .03, v: .12 }); }
    else if (t === 'P') { hiss({ t: .22, v: .16, f: 2200, to: 6000, q: .6 }); hiss({ at: .24, t: .16, v: .14, f: 5200, to: 2600, q: .6 }); }
    else for (let i = 0; i < 3; i++) { const at = i * .15; osc(1250 + i * 60, { at, t: .12, v: .1, wet: 1 }); osc(210, { at, t: .05, v: .2, to: 130 }); hiss({ at, t: .02, v: .14, f: 3400 }); }
  };
  GS.fast = () => { if (!ok()) return; hiss({ t: .32, v: .2, f: 900, to: 6500, q: .9 }); for (let i = 0; i < 8; i++) osc(700 + i * 90, { at: i * (.05 - i * .003), t: .04, v: .12 }); mar(note(6), .3, .2, .35); }; // 用加速券：嗖
  GS.done = () => { if (!ok()) return; pop(0, .22); soft(1175, .05, .18, .7); soft(1568, .19, .17, .9); mar(note(4), .19, .16, .5); }; // 做好了：叮咚
  GS.box = () => { if (!ok()) return; hiss({ t: .13, v: .26, f: 1300, to: 4200, q: .7 }); osc(150, { at: .02, t: .09, v: .24, to: 85 }); pop(.14, .24, 1.1); mar(note(4), .18, .18, .3); }; // 撕开快递
  GS.up = () => { if (!ok()) return; for (let i = 0; i < 5; i++) hiss({ at: i * .045, t: .018, v: .2, f: 2400 + i * 260, q: 2 }); [0, 2, 4, 5, 7].forEach((x, i) => mar(note(x), .24 + i * .075, .28, i === 4 ? .8 : .35)); bell(note(9), .62, .12, 1); hiss({ at: .5, t: .6, v: .045, f: 6500, to: 11000, q: .8 }); }; // 台子升级：上紧发条，一路往上
  GS.sip = () => { if (!ok()) return; for (let i = 0; i < 5; i++) { const f = 320 + Math.random() * 260; osc(f, { at: i * .07, t: .07, v: .2, to: f * 1.9 }); } mar(note(5), .38, .2, .4); };
  GS.no = () => { if (!ok()) return; osc(240, { t: .12, v: .22, type: 'triangle', to: 190 }); osc(190, { at: .12, t: .16, v: .2, type: 'triangle', to: 140 }); };
  GS.honk = () => { if (!ok()) return; osc(350, { t: .13, v: .1, type: 'sawtooth', to: 260 }); osc(320, { at: .16, t: .2, v: .1, type: 'sawtooth', to: 225 }); };
  GS.win = () => { if (!ok()) return; [0, 2, 4, 5].forEach((x, i) => mar(note(x), i * .1, .3, i === 3 ? .9 : .4)); [5, 7, 9].forEach((x, i) => bell(note(x), .4 + i * .07, .09)); };
  g.GS = GS;
})(typeof window !== 'undefined' ? window : globalThis);
