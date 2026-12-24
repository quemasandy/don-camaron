import '@testing-library/jest-dom/vitest';

// jsdom todavía no implementa <dialog>.showModal(); lo simulamos para las pruebas.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
