/**
 * Heap implementation for priority queue
 *
 * @param compare - a function that compares two elements in the heap.
 * Return a `-1` (or negative number) if the first element is less than the second,
 * a `1` (or positive number) if the first element is greater than the second,
 * and `0` if they are equal.
 */
export function Heap(compare = (a, b) => a - b) {
  const _nodes = [];

  function push(...xs) {
    xs.forEach((x) => _push(x));
  }

  function _push(x) {
    _nodes.push(x);
    _fixUp(_nodes.length - 1);
  }

  function peek() {
    return _nodes[0];
  }

  function pop() {
    const top = _nodes[0];
    const last = _nodes.pop();
    if (_nodes.length > 0) {
      _nodes[0] = last;
      _fixDown(0);
    }
    return top;
  }

  function size() {
    return _nodes.length;
  }

  function toArray() {
    return [..._nodes];
  }

  function toString() {
    return _nodes.toString();
  }

  function _left(i) {
    const left = 2 * i + 1;
    return left < _nodes.length ? left : -1;
  }

  function _right(i) {
    const right = 2 * i + 2;
    return right < _nodes.length ? right : -1;
  }

  function _parent(i) {
    const parent = Math.floor((i - 1) / 2);
    return parent >= 0 ? parent : -1;
  }

  function _at(i) {
    return i >= 0 && i < _nodes.length ? _nodes[i] : undefined;
  }

  function _swap(i, j) {
    [_nodes[i], _nodes[j]] = [_nodes[j], _nodes[i]];
  }

  function _fixUp(i) {
    let p = _parent(i);
    while (i > 0 && compare(_nodes[i], _nodes[p]) < 0) {
      _swap(i, p);
      [i, p] = [p, _parent(i)];
    }
  }

  // non-recursively fix down
  function _fixDown(i) {
    let l = _left(i);
    let r = _right(i);
    while (l >= 0) {
      let min = i;
      if (compare(_at(l) ?? Infinity, _at(min)) < 0) {
        min = l;
      }
      if (compare(_at(r) ?? Infinity, _at(min)) < 0) {
        min = r;
      }
      if (min === i) {
        break;
      }
      _swap(i, min);
      [i, l, r] = [min, _left(min), _right(min)];
    }
  }

  return {
    size,
    push,
    peek,
    pop,
    toArray,
    toString,
  };
}

Heap.from = function (arr) {
  const heap = Heap();
  arr.forEach((x) => heap.push(x));
  return heap;
};
