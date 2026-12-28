import test from 'node:test';
import assert from 'node:assert/strict';
import {hashPassword,verifyPassword,newToken,hashToken} from '../src/auth/crypto.js';
test('password salted and verified',()=>{
 const a=hashPassword('Demo12345!'), b=hashPassword('Demo12345!');
 assert.notEqual(a,b);assert.ok(verifyPassword('Demo12345!',a));assert.equal(verifyPassword('wrong',a),false);
});
test('session tokens are random and hashed',()=>{
 const a=newToken(),b=newToken();assert.match(a,/^[a-f0-9]{64}$/);assert.notEqual(a,b);assert.notEqual(hashToken(a),a);assert.equal(hashToken(a),hashToken(a));
});
