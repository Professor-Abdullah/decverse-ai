'use strict';
const MAX = 500;
const map = new Map();
module.exports = {
  set(id, value) {
    if (map.size >= MAX && !map.has(id)) map.delete(map.keys().next().value);
    map.set(id, value);
  },
  get: (id) => map.get(id),
  has: (id) => map.has(id),
};
