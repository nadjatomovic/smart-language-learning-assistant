import {test} from 'node:test';import assert from 'node:assert/strict';import {grade,processEvent} from './quiz.js';
test('all correct',()=>assert.equal(grade([0,1,2,0,3]).accuracy,100));
test('mixed results',()=>{const event=grade([0,0,2,1,3]);assert.equal(event.accuracy,60);assert.deepEqual(processEvent('analytics',event).weakWords,['knowledge','opportunity']);assert.equal(processEvent('vocabulary',event).words[1].status,'LEARNING');assert.match(processEvent('notification',event).message,/3 of 5/);});
test('invalid answers rejected',()=>{assert.throws(()=>grade([0]));assert.throws(()=>grade([0,1,2,0,9]));});
