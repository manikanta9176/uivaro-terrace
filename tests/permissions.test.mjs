import {test} from 'node:test';
import assert from 'node:assert/strict';
import {permissions} from '../packages/ui/src/permissions.ts';
test('viewers and unknown roles cannot write',()=>{for(const role of ['viewer','unknown',''])assert.deepEqual(permissions(role),{canWrite:false,canManageResources:false,canDeploy:false})});
test('stage role can edit drafts but cannot create resources or deploy',()=>assert.deepEqual(permissions('stage'),{canWrite:true,canManageResources:false,canDeploy:false}));
test('stage-only members cannot create resources or deploy',()=>{for(const role of ['owner','admin','developer'])assert.deepEqual(permissions(role,true),{canWrite:true,canManageResources:false,canDeploy:false})});
test('full members can manage resources and deploy',()=>{for(const role of ['owner','admin','developer'])assert.deepEqual(permissions(role),{canWrite:true,canManageResources:true,canDeploy:true})});
