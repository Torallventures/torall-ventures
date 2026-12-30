const crypto=require('crypto');
const HASH='0cc110867b048f6bf8850774f736c351a2055f0d4684515cc08b607657155ad0';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const mac=(k,v)=>crypto.createHmac('sha256',k).update(v).digest();
module.exports=(req,res)=>{
  const b=typeof req.body==='string'?JSON.parse(req.body||'{}'):req.body||{};
  if(sha(String(b.code||''))!==HASH)return res.status(401).json({});
  const {R2_ACCOUNT_ID:acct,R2_ACCESS_KEY_ID:id,R2_SECRET_ACCESS_KEY:secret,R2_BUCKET:bucket}=process.env;
  const cloud=!!(acct&&id&&secret&&bucket);
  if(!b.key||!cloud)return res.json({cloud});
  if(!['GET','PUT'].includes(b.method)||!/^apples\/(library\.json|s\/\d+)$/.test(b.key))return res.status(400).json({});
  const host=acct+'.r2.cloudflarestorage.com',now=new Date().toISOString().replace(/[-:]|\.\d{3}/g,''),day=now.slice(0,8),scope=day+'/auto/s3/aws4_request';
  const path='/'+bucket+'/'+b.key;
  const q=new URLSearchParams({'X-Amz-Algorithm':'AWS4-HMAC-SHA256','X-Amz-Credential':id+'/'+scope,'X-Amz-Date':now,'X-Amz-Expires':'3600','X-Amz-SignedHeaders':'host'}).toString();
  const canon=[b.method,path,q,'host:'+host+'\n','host','UNSIGNED-PAYLOAD'].join('\n');
  const key=['auto','s3','aws4_request'].reduce(mac,mac('AWS4'+secret,day));
  const sig=mac(key,['AWS4-HMAC-SHA256',now,scope,sha(canon)].join('\n')).toString('hex');
  res.json({url:'https://'+host+path+'?'+q+'&X-Amz-Signature='+sig});
};
