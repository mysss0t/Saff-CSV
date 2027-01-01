// Read standard UTF-8 OOXML workbooks locally. Only inflate the required parts.
async function readSheet(file, index, onSheets) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(bytes.buffer);
  const u16 = i => view.getUint16(i, true);
  const u32 = i => view.getUint32(i, true);
  const decode = data => new TextDecoder('utf-8', {fatal:true}).decode(data);
  const invalid = () => { throw Error('تعذر قراءة Excel. احفظ الورقة بصيغة XLSX عادية أو CSV UTF-8.'); };
  let end = bytes.length - 22;
  while (end >= 0 && u32(end) !== 0x06054b50) end--;
  if (end < 0 || u16(end+10)>2000) invalid();
  const parts = new Map();
  let pos = u32(end+16);
  for (let i=0; i<u16(end+10); i++) {
    if (u32(pos)!==0x02014b50) invalid();
    const n = u16(pos+28);
    parts.set(decode(bytes.subarray(pos+46,pos+46+n)),pos);
    pos += 46+n+u16(pos+30)+u16(pos+32);
  }
  let budget = 12*1024*1024;
  async function xml(name) {
    const p = parts.get(name);
    if (p===undefined || u16(p+8)&1) invalid();
    const local = u32(p+42), method = u16(p+10);
    if (u32(local)!==0x04034b50 || ![0,8].includes(method)) invalid();
    const start = local+30+u16(local+26)+u16(local+28);
    let stream = new Blob([bytes.subarray(start,start+u32(p+20))]).stream();
    if (method===8) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'));
    const reader = stream.getReader(), chunks = [];
    while (true) {
      const {value,done} = await reader.read();
      if (done) break;
      budget -= value.length;
      if (budget<0) {
        await reader.cancel();
        throw Error('حجم بيانات Excel بعد فك الضغط يتجاوز 12 ميغابايت.');
      }
      chunks.push(value);
    }
    const blob = new Blob(chunks);
    if (blob.size!==u32(p+24)) invalid();
    const raw = decode(await blob.arrayBuffer());
    if (/<!DOCTYPE/i.test(raw)) invalid();
    const doc = new DOMParser().parseFromString(raw,'application/xml');
    if (doc.querySelector('parsererror')) invalid();
    return doc;
  }
  const tags = (node,name) => Array.from(node.getElementsByTagNameNS('*',name));
  const book = await xml('xl/workbook.xml');
  const links = tags(await xml('xl/_rels/workbook.xml.rels'),'Relationship');
  const sheets = [];
  for (const sheet of tags(book,'sheet')) {
    if ((sheet.getAttribute('state') || 'visible') !== 'visible') continue;
    const id = Array.from(sheet.attributes).find(a=>a.localName==='id')?.value;
    const link = links.find(r=>r.getAttribute('Id')===id);
    if (link?.getAttribute('Type')?.endsWith('/worksheet'))
      sheets.push({name:sheet.getAttribute('name'),link});
  }
  if (!sheets[index]) throw Error('لا توجد ورقة بيانات ظاهرة.');
  onSheets(sheets.map(s=>s.name));
  const {name,link} = sheets[index];
  const target = link.getAttribute('Target');
  const doc = await xml(target.startsWith('/')?target.slice(1):'xl/'+target);
  const string = node => tags(node,'t').map(t=>t.textContent).join('');
  const shared = parts.has('xl/sharedStrings.xml') ?
    tags(await xml('xl/sharedStrings.xml'),'si').map(string) : [];
  const rows = [];
  let width = 0, length = 0;
  for (const row of tags(doc,'row')) {
    const values = [];
    for (const cell of tags(row,'c')) {
      const ref = /^([A-Z]{1,3})\d+$/.exec(cell.getAttribute('r'));
      if (!ref) invalid();
      const col = [...ref[1]].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0);
      if (col>200) throw Error('الحد الأقصى 200 عمود.');
      const type = cell.getAttribute('t');
      if (tags(cell,'f').length || type==='e')
        throw Error('تحتوي الورقة على صيغ أو أخطاء. راجعها والصق القيم فقط قبل الفحص.');
      let value = tags(cell,'v')[0]?.textContent ?? '';
      if (type==='inlineStr') value = string(cell);
      if (type==='s') value = shared[value];
      if (typeof value!=='string') invalid();
      length += value.length;
      if (length>4000000) throw Error('قسّم الورقة إلى أجزاء أصغر.');
      values[col-1] = value;
    }
    if (!values.some(v=>v!=='')) continue;
    width = Math.max(width,values.length);
    if ((rows.length+1)*width>150000) throw Error('الحد الأقصى 150 ألف خانة.');
    rows.push(values);
  }
  if (rows.length<2) throw Error('أضف عناوين وبيانات في أول ورقة.');
  return {name, rows:rows.map(row=>Array.from({length:width},(_,i)=>row[i]??''))};
}
