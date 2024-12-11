export function withCache({ has, get, set }) {
  return function (fn) {
    return function () {
      if (has(...arguments)) {
        return get(...arguments);
      }

      const result = fn.apply(this, arguments);

      if (result) {
        set(result, ...arguments);
      }

      return result;
    };
  };
}

export function Cache({ serialize = JSON.stringify } = {}) {
  const store = new Map();
  return {
    has(...args) {
      return store.has(serialize(args));
    },
    get(...args) {
      return store.get(serialize(args));
    },
    set(result, ...args) {
      store.set(serialize(args), result);
    },
  };
}
