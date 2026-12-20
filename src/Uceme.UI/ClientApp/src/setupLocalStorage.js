// Jest setup file that provides a basic localStorage mock when none is available
function hasWorkingStorage(target) {
  try {
    if (!target || !target.localStorage) {
      return false;
    }
    target.localStorage.getItem('__jest_test__');
    return true;
  } catch (e) {
    return false;
  }
}

if (!hasWorkingStorage(global)) {
  const localStorageMock = {
    getItem: jest.fn(() => null),
    setItem: jest.fn(() => undefined),
    removeItem: jest.fn(() => undefined),
    clear: jest.fn(() => undefined),
  };

  try {
    Object.defineProperty(global, 'localStorage', {
      value: localStorageMock,
      configurable: true,
      writable: true,
    });
  } catch (e) {
    // ignore in case of restricted environment
  }

  try {
    if (typeof window !== 'undefined' && !hasWorkingStorage(window)) {
      Object.defineProperty(window, 'localStorage', {
        value: localStorageMock,
        configurable: true,
        writable: true,
      });
    }
  } catch (e) {
    // ignore in case of restricted environment
  }
}

module.exports = {};
