/*
 * Kode worker untuk cache frame. Kedua fungsi di bawah diserialisasi dengan
 * Function.toString lalu dijalankan di dalam blob Worker, jadi keduanya TIDAK
 * boleh memakai variabel dari luar fungsi (hanya API global browser).
 *
 * Port dari red-tile-soda/_src/worker.js. Perbedaannya: urutan potongan video
 * (timeline) dan posisi tiap klip sekarang dikirim lewat pesan, bukan ditulis
 * mati, supaya komponen ini bisa dipakai klien lain.
 */

/* Encoder: menggambar 1 frame (1 atau 2 lapisan) lalu menyimpannya sebagai JPEG. */
function encMain() {
  let cv, cx;
  onmessage = async (e) => {
    const d = e.data;
    if (!cv) { cv = new OffscreenCanvas(d.cw, d.ch); cx = cv.getContext('2d'); }
    const s = d.cw / 1080;
    const put = (bmp, p) => {
      if (!p) cx.drawImage(bmp, 0, 0, d.cw, d.ch);
      else cx.drawImage(bmp, p.x * s, p.y * s, p.w * s, p.h * s);
    };
    cx.globalAlpha = 1;
    if (!d.b) {
      const p = d.places[d.ac];
      if (p && p.pad) { cx.fillStyle = p.pad.color; cx.fillRect(0, 0, Math.ceil(p.pad.w * s), d.ch); }
      put(d.a, p);
    } else { // campuran: lapisan bawah penuh, lapisan atas dengan alpha
      put(d.a, d.places[d.ac]);
      cx.globalAlpha = d.alpha;
      put(d.b, d.places[d.bc]);
      cx.globalAlpha = 1;
    }
    if (d.a) d.a.close(); if (d.b) d.b.close();
    const blob = await cv.convertToBlob({ type: 'image/jpeg', quality: d.quality || 0.9 });
    postMessage({ i: d.i, blob });
  };
}

/* Worker utama: fetch -> demux (mp4box) -> decode (WebCodecs) -> rute ke slot frame. */
function workerMain(TOTAL, ENC_SRC) {
  let encs = [], encLoad = [], out = 0, conv = 0, cw, ch, sent = 0, TL = [], PLACES = [], QUALITY = 0.9;
  const hold = {};
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function pickEnc() { let k = 0; for (let j = 1; j < encs.length; j++) if (encLoad[j] < encLoad[k]) k = j; return k; }
  function send(msg) {
    const k = pickEnc(); encLoad[k]++; out++;
    const tr = []; if (msg.a) tr.push(msg.a); if (msg.b) tr.push(msg.b);
    msg.cw = cw; msg.ch = ch; msg.places = PLACES; msg.quality = QUALITY;
    encs[k].postMessage(msg, tr);
  }
  /* c = indeks klip, n = nomor frame di klip itu */
  function route(c, n, bmp) {
    for (const e of TL) {
      if (e.type === 'clip') {
        if (e.clip === c && n >= e.from && n <= e.to) return send({ i: e.at + n - e.from, ac: c, a: bmp });
      } else if (e.type === 'blend') {
        const isBase = e.base.clip === c && n >= e.base.from && n <= e.base.to;
        const isOver = e.over.clip === c && n >= e.over.from && n <= e.over.to;
        if (!isBase && !isOver) continue;
        const m = n - (isBase ? e.base.from : e.over.from);
        const len = e.base.to - e.base.from + 1;
        const key = e.at + m;
        const h = hold[key] || (hold[key] = {});
        h[isBase ? 'a' : 'b'] = bmp;
        if (h.a && h.b) {
          send({ i: key, ac: e.base.clip, a: h.a, bc: e.over.clip, b: h.b, alpha: (m + 1) / (len + 1) });
          delete hold[key];
        }
        return;
      }
    }
    bmp.close();
  }
  function description(file, track) {
    const trak = file.getTrackById(track.id);
    for (const entry of trak.mdia.minf.stbl.stsd.entries) {
      const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
      if (box) {
        const s = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
        box.write(s);
        return new Uint8Array(s.buffer, 8); // lewati header box
      }
    }
    throw new Error('no codec description (avcC) in clip');
  }
  function demux(buf) {
    return new Promise((res, rej) => {
      const f = MP4Box.createFile(); let track, samples = [], done = false;
      const finish = () => { if (!done) { done = true; res({ track, samples, desc: description(f, track) }); } };
      f.onError = (e) => rej(new Error('mp4box: ' + e));
      f.onReady = (info) => {
        track = info.videoTracks[0];
        if (!track) return rej(new Error('no video track'));
        f.setExtractionOptions(track.id, null, { nbSamples: 100000 });
        f.start();
      };
      f.onSamples = (id, user, s) => { for (const x of s) samples.push(x); if (samples.length >= track.nb_samples) finish(); };
      buf.fileStart = 0; f.appendBuffer(buf); f.flush();
      setTimeout(() => { if (!done) samples.length ? finish() : rej(new Error('demux produced no samples')); }, 15000);
    });
  }
  async function decode(info, c) {
    let n = 0, err = null;
    const dec = new VideoDecoder({
      output: async (frame) => {
        const idx = n++; conv++;
        try { const bmp = await createImageBitmap(frame); frame.close(); route(c, idx, bmp); }
        catch (e) { try { frame.close(); } catch (_) {} err = e; }
        conv--;
      },
      error: (e) => { err = e; },
    });
    const v = info.track.video || {};
    dec.configure({ codec: info.track.codec, codedWidth: v.width, codedHeight: v.height, description: info.desc });
    for (const s of info.samples) {
      while ((out + conv > 16 || dec.decodeQueueSize > 6) && !err) await wait(4);
      if (err) throw err;
      dec.decode(new EncodedVideoChunk({
        type: s.is_sync ? 'key' : 'delta',
        timestamp: Math.round(1e6 * s.cts / s.timescale),
        duration: Math.round(1e6 * s.duration / s.timescale),
        data: s.data,
      }));
    }
    await dec.flush();
    while (conv > 0 && !err) await wait(4);
    if (err) throw err;
    dec.close();
    return n;
  }
  const fetchBuf = (u, name) => fetch(u).then((r) => { if (!r.ok) throw new Error(name + ' HTTP ' + r.status); return r.arrayBuffer(); });
  onmessage = async (e) => {
    const d = e.data; cw = d.cw; ch = d.ch; TL = d.timeline; PLACES = d.places; QUALITY = d.quality || 0.9;
    try {
      importScripts(d.mp4box);
      const encUrl = URL.createObjectURL(new Blob([ENC_SRC], { type: 'text/javascript' }));
      for (let k = 0; k < 4; k++) {
        const w = new Worker(encUrl); encLoad.push(0);
        w.onmessage = (ev) => { encLoad[k]--; out--; sent++; postMessage(ev.data); };
        w.onerror = (ev) => postMessage({ error: 'encoder: ' + (ev.message || 'failed') });
        encs.push(w);
      }
      postMessage({ total: TOTAL });
      const bufs = await Promise.all(d.clips.map((u, k) => fetchBuf(u, 'clip ' + k)));
      const infos = await Promise.all(bufs.map(demux));
      const counts = await Promise.all(infos.map((info, k) => decode(info, k)));
      while (out > 0) await wait(10);
      postMessage({ done: true, sent, decoded: counts });
    } catch (err) { postMessage({ error: String((err && err.message) || err) }); }
  };
}

export function buildWorkerSource(total) {
  return '(' + workerMain.toString() + ')(' + total + ',' + JSON.stringify('(' + encMain.toString() + ')()') + ')';
}
