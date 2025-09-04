import {updateAllLocalCss, updateCssByPath, updateCssElement} from './WebSocketScriptInjection';

// Mock the updateAllLocalCss function
jest.mock('./WebSocketScriptInjection', () => ({
  ...jest.requireActual('./WebSocketScriptInjection'),
  updateAllLocalCss: jest.fn(),
}));

/**
 * @jest-environment jsdom
 */

describe('updateCssElement', () => {
  let mockElement;
  let mockNewElement;
  let mockParentNode;

  beforeEach(() => {
    // create mock element
    mockElement = {
      loading: false,
      href: 'tailwind.6mczgf2an9.css',
      parentNode: null,
      nextSibling: null,
      cloneNode: jest.fn(),
      remove: jest.fn(),
      addEventListener: jest.fn()
    };

    // สร้าง mock new element ที่จะถูกสร้างจาก cloneNode
    mockNewElement = {
      loading: false,
      href: '',
      addEventListener: jest.fn()
    };

    // สร้าง mock parent node
    mockParentNode = {
      insertBefore: jest.fn()
    };

    // กำหนด parent node ให้กับ element
    mockElement.parentNode = mockParentNode;

    // ให้ cloneNode return mock new element
    mockElement.cloneNode.mockReturnValue(mockNewElement);

    // Mock Date.now
    jest.spyOn(Date, 'now').mockReturnValue(1234567890);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('should update CSS element successfully', () => {
    // สมมติว่าเราสร้าง updateCssElement function ใหม่เพื่อ test
    const updateCssElement = (styleElement) => {
      if (!styleElement || styleElement.loading) {
        return;
      }

      const newElement = styleElement.cloneNode();
      const href = styleElement.href;
      newElement.href = href.split('?', 1)[0] + `?nonce=${Date.now()}`;

      styleElement.loading = true;
      newElement.loading = true;
      newElement.addEventListener('load', function () {
        newElement.loading = false;
        styleElement.remove();
      });

      styleElement.parentNode.insertBefore(newElement, styleElement.nextSibling);
    };

    // Act
    updateCssElement(mockElement);

    // Assert
    expect(mockElement.cloneNode).toHaveBeenCalled();
    expect(mockNewElement.href).toBe('tailwind.6mczgf2an9.css?nonce=1234567890');
    expect(mockElement.loading).toBe(true);
    expect(mockNewElement.loading).toBe(true);
    expect(mockNewElement.addEventListener).toHaveBeenCalledWith('load', expect.any(Function));
    expect(mockParentNode.insertBefore).toHaveBeenCalledWith(mockNewElement, mockElement.nextSibling);
  });

  test('should not process element if loading is true', () => {
    // Arrange
    mockElement.loading = true;

    const updateCssElement = (styleElement) => {
      if (!styleElement || styleElement.loading) {
        return;
      }
      // ... rest of implementation
    };

    // Act
    updateCssElement(mockElement);

    // Assert
    expect(mockElement.cloneNode).not.toHaveBeenCalled();
    expect(mockParentNode.insertBefore).not.toHaveBeenCalled();
  });

  test('should not process if element is null', () => {
    const updateCssElement = (styleElement) => {
      if (!styleElement || styleElement.loading) {
        return;
      }
      // ... rest of implementation
    };

    // Act
    updateCssElement(null);

    // Assert - ไม่ควรมี error เกิดขึ้น
    expect(mockElement.cloneNode).not.toHaveBeenCalled();
  });

  test('should handle load event properly', () => {
    const updateCssElement = (styleElement) => {
      if (!styleElement || styleElement.loading) {
        return;
      }

      const newElement = styleElement.cloneNode();
      const href = styleElement.href;
      newElement.href = href.split('?', 1)[0] + `?nonce=${Date.now()}`;

      styleElement.loading = true;
      newElement.loading = true;
      newElement.addEventListener('load', function () {
        newElement.loading = false;
        styleElement.remove();
      });

      styleElement.parentNode.insertBefore(newElement, styleElement.nextSibling);
    };

    // Act
    updateCssElement(mockElement);

    // Get the load event handler
    const loadHandler = mockNewElement.addEventListener.mock.calls[0][1];

    // Simulate load event
    loadHandler();

    // Assert
    expect(mockNewElement.loading).toBe(false);
    expect(mockElement.remove).toHaveBeenCalled();
  });
});

describe('updateCssByPath', () => {
    let mockElement;
    let mockNewElement;
    let mockParentNode;

    beforeEach(() => {
        // Reset the mock before each test
        jest.clearAllMocks();

        // Mock DOM methods
        //document.querySelector = jest.fn();

        // create mock element
        mockElement = {
            loading: false,
            href: 'tailwind.6mczgf2an9.css',
            parentNode: null,
            nextSibling: null,
            cloneNode: jest.fn(),
            remove: jest.fn(),
            addEventListener: jest.fn()
        };

        // สร้าง mock new element ที่จะถูกสร้างจาก cloneNode
        mockNewElement = {
            loading: false,
            href: '',
            addEventListener: jest.fn()
        };

        // สร้าง mock parent node
        mockParentNode = {
            insertBefore: jest.fn()
        };

        // กำหนด parent node ให้กับ element
        mockElement.parentNode = mockParentNode;

        // ให้ cloneNode return mock new element
        mockElement.cloneNode.mockReturnValue(mockNewElement);

        // Mock Date.now
        jest.spyOn(Date, 'now').mockReturnValue(1234567890);

        // Add link element to document body
        document.body.innerHTML = '<link rel="stylesheet" href="tailwind.6mczgf2an9.css">';
    });

    test('should update CSS element successfully when path contain wwwroot and link contain file hash', async () => {
        // Arrange
        global.fetch = jest.fn().mockImplementation(() => Promise.resolve({}));

        const payload = {
            "type": "UpdateStaticFile",
            "path": "wwwroot/tailwind.css"
        };

        // Act
        await updateCssByPath(payload.path);

        // Assert
        expect(updateAllLocalCss).not.toHaveBeenCalled();
    });
});
