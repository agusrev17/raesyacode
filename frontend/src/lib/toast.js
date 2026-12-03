export function toast(message, type = 'info') {
  window.dispatchEvent(new CustomEvent('raesya-toast', { detail: { id: Date.now() + Math.random(), message, type } }));
}
