import xx from '../../../src/BuiltInTools/BrowserRefresh/WebSocketScriptInjection.js'

/**
 * @jest-environment jsdom
 */

describe('updateStaticFile', function() {
  let mockLocation;
  let mockConsole;
  let mockUpdateCssByPath;

  beforeEach(() => {
    // Mock location.reload
    mockLocation = {
      reload: jest.fn()
    };
    Object.defineProperty(window, 'location', {
      value: mockLocation,
      writable: true
    });

    // Mock console.debug
    mockConsole = {
      debug: jest.fn()
    };
    Object.defineProperty(window, 'console', {
      value: mockConsole,
      writable: true
    });

    // Mock updateCssByPath function
    mockUpdateCssByPath = jest.fn();
    global.updateCssByPath = mockUpdateCssByPath;
  });

  test('should call updateCssByPath for CSS files', () => {
    updateStaticFile('styles.css');

    expect(mockUpdateCssByPath).toHaveBeenCalledWith('styles.css');
    expect(mockLocation.reload).not.toHaveBeenCalled();
  });

  test('should reload page for non-CSS files', () => {
    updateStaticFile('script.js');

    expect(mockConsole.debug).toHaveBeenCalledWith('File change detected to file script.js. Reloading page...');
    expect(mockLocation.reload).toHaveBeenCalled();
    expect(mockUpdateCssByPath).not.toHaveBeenCalled();
  });

  test('should reload page for null path', () => {
    updateStaticFile(null);

    expect(mockConsole.debug).toHaveBeenCalledWith('File change detected to file null. Reloading page...');
    expect(mockLocation.reload).toHaveBeenCalled();
  });

  test('should reload page for undefined path', () => {
    updateStaticFile(undefined);

    expect(mockConsole.debug).toHaveBeenCalledWith('File change detected to file undefined. Reloading page...');
    expect(mockLocation.reload).toHaveBeenCalled();
  });
});
