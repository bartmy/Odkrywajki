/* PLACES and ADVENTURES as they are in index.html */
const fs=require('fs'), path=require('path'), html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const from=html.indexOf('const PLACES='), to=html.indexOf('\n/* ',html.indexOf('const ADVENTURES='));
module.exports=new Function(html.slice(from,to).replace(/\nconst RULES=[\s\S]*$/,'')+'\nreturn {PLACES,ADVENTURES};')();
