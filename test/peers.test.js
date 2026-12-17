'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const Peers = require('..');

test('adds, replaces, and removes a custom ID matching an Object property', () => {
    const peers = new Peers();
    const first = { id: 'constructor', weight: 3 };
    const replacement = { id: first.id, weight: 5 };

    assert.equal(peers.add(first), first.id);
    assert.equal(peers.size(), 1);
    assert.equal(peers.get(), first);

    assert.equal(peers.add(replacement), first.id);
    assert.equal(peers.size(), 1);
    assert.equal(peers.get(), replacement);

    peers.remove(first.id);
    assert.equal(peers.size(), 0);
    assert.equal(peers.get(), null);
});

test('removing an absent ID matching an Object property leaves the pool intact', () => {
    const peers = new Peers();
    const peer = { id: 'a', weight: 1 };
    peers.add(peer);

    peers.remove('toString');

    assert.equal(peers.size(), 1);
    assert.equal(peers.get(), peer);
});

test('a failed add leaves the pool empty and permits a retry', () => {
    const peers = new Peers();
    const peer = { id: 'a', weight: 1 };

    assert.throws(() => peers.add(Object.freeze({ ...peer })), TypeError);
    assert.equal(peers.size(), 0);
    assert.equal(peers.get(), null);

    assert.equal(peers.add(peer), peer.id);
    assert.equal(peers.size(), 1);
    assert.equal(peers.get(), peer);
});

test('a failed replacement leaves the previous peer in the pool', () => {
    const peers = new Peers();
    const original = { id: 'a', weight: 1 };
    peers.add(original);

    assert.throws(() => peers.add(Object.freeze({ id: original.id, weight: 2 })), TypeError);
    assert.equal(peers.size(), 1);
    assert.equal(peers.get(), original);
});

test('generated IDs, default weights, iteration context, and predicate removal work together', () => {
    const peers = new Peers();
    const first = { server: 'first' };
    const second = { server: 'second' };

    assert.equal(peers.add(null), false);
    assert.match(peers.add(first), /^peer_\d+$/);
    assert.equal(peers.add(second), second.id);
    assert.notEqual(first.id, second.id);
    assert.equal(first.weight, 10);
    assert.equal(first.currentWeight, 10);
    assert.equal(first.effectiveWeight, 10);

    const context = { visited: [] };
    peers.each(function (peer) {
        this.visited.push(peer);
    }, context);
    assert.deepEqual(context.visited, [first, second]);

    peers.remove((peer) => peer === first);
    assert.equal(peers.size(), 1);
    assert.equal(peers.get(), second);
});

test('the 5:2:1 schedule repeats and reset restores the starting sequence', () => {
    const peers = new Peers();
    peers.add({ id: 'a', weight: 5 });
    peers.add({ id: 'b', weight: 2 });
    peers.add({ id: 'c', weight: 1 });

    const cycle = ['a', 'a', 'b', 'a', 'a', 'c', 'a', 'b'];
    const select = (count) => Array.from({ length: count }, () => peers.get().id);
    assert.deepEqual(select(2 * cycle.length), [...cycle, ...cycle]);

    select(3);
    peers.reset();
    assert.deepEqual(select(cycle.length), cycle);
});

test('equal weights break ties in the original object key order', () => {
    const peers = new Peers();
    const ids = ['b', '10', 'a', '2'];
    for (const id of ids) {
        peers.add({ id, weight: 1 });
    }

    assert.deepEqual(ids.map(() => peers.get().id), ['2', '10', 'b', 'a']);
});
