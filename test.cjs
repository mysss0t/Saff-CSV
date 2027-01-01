const fs=require('node:fs'), assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const {parse,analyze,csv,prepare}=Function(source.split('let version=')[0]+'return {parse, analyze, csv, prepare}')();
const r=analyze(parse(fs.readFileSync('sample.csv','utf8')));
assert.equal(r.total,4);
assert.equal(r.duplicates,1);
assert.deepEqual(r.missing,[0,1,1]);
assert.deepEqual(parse(csv(r.clean)),r.clean);
assert.deepEqual(parse('a;b\n"x;y";"z""z"\n"a\nb";2')[1],['x;y','z"z']);
assert.throws(()=>parse('a,b\n1'));
assert.throws(()=>parse('a,b\n"1,2'));
assert.deepEqual(parse('س،ص\n١،٢')[1],['١','٢']);
console.log('Passed');
assert.deepEqual(r.issues.map(i=>i[0]),['3','4','5']);
assert.equal(r.issues[1][2],'يطابق السجل 2');
const data=[['a','b'],[' 1','x'],['1','x'],['1',' ']];
assert.deepEqual(prepare(data,{trim:true,drop:true,dedup:true}),{
 result:[['a','b'],['1','x']],incomplete:1,repeated:1,changed:1
});
assert.deepEqual(prepare(data,{}).result,data);
assert.equal(data[1][0],' 1');
