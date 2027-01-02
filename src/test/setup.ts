import '@testing-library/jest-dom/vitest';

// jsdom has no canvas and logs an error for each attempt to use one.
HTMLCanvasElement.prototype.getContext = () => null;
