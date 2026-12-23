// Hur mycket av Apples timkvot (3 600 anrop, delas av alla spel) som är kvar:  node asc/asc-kvot.mjs
import fs from 'fs'; import crypto from 'crypto';
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', key = fs.readFileSync(`C:/Users/palss/Downloads/AuthKey_${KID}.p8`, 'utf8');
const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), n = Math.floor(Date.now() / 1000);
const t = `${b({ alg: 'ES256', kid: KID, typ: 'JWT' })}.${b({ iss: ISS, iat: n - 60, exp: n + 600, aud: 'appstoreconnect-v1' })}`;
const r = await fetch('https://api.appstoreconnect.apple.com/v1/apps/6850263794/appStoreVersions?limit=5', { headers: { Authorization: `Bearer ${t}.${crypto.sign('sha256', Buffer.from(t), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}` } });
console.log(new Date().toTimeString().slice(0, 8), r.status, r.headers.get('x-rate-limit'));
if (r.ok) for (const v of (await r.json()).data) console.log(v.attributes.versionString, v.attributes.appVersionState, v.id);
