# Weighted Round Robin

A zero-dependency Node.js module for selecting peers with a smooth weighted round-robin algorithm similar to Nginx’s. Peers with higher weights are selected more often, with selections spread across the rotation.

## Installation

```sh
npm install weighted-round-robin
```

## Usage

```js
const Peers = require('weighted-round-robin');

const peers = new Peers();
peers.add({ server: '192.168.1.1:80', weight: 5 });
peers.add({ server: '192.168.1.2:80', weight: 2 });
peers.add({ server: '192.168.1.3:80', weight: 1 });

for (let i = 0; i < 8; i++) {
  console.log(peers.get().server);
}
```

Over these eight calls, the first server is selected five times, the second twice, and the third once. Each peer can carry any fields your application needs, such as the `server` field above.

## API

### `peers.add(peer)`

Adds a peer and returns its ID. Pass an `id` to use your own identifier, or let the library generate one. Adding a peer with an existing ID replaces that peer. Omit `weight` to use the default of `10`.

`add()` modifies the object you pass in. It writes a generated `id` when needed, applies the default weight, and initializes `currentWeight` and `effectiveWeight`. To keep your original object untouched, pass a copy with `peers.add({ ...peer })`.

### `peers.get()`

Selects the next peer and returns the same object that was added. Returns `null` when the pool is empty.

### `peers.reset()`

Resets each peer’s scheduling weights to its configured `weight` and restarts the rotation.

### `peers.each(fn, context)`

Calls `fn(peer)` for each peer. If supplied, `context` becomes `this` inside the callback.

### `peers.remove(id)`

Removes the peer with the given ID. Use the ID returned by `add()`.

### `peers.remove(predicate)`

Calls `predicate(peer)` for each peer and removes every peer for which it returns `true`.

### `peers.size()`

Returns the number of peers in the pool.

## License

[MIT](LICENSE)
