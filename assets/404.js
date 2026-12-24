(() => {
  'use strict';

  const backBtn = document.getElementById('error-back-btn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (history.length > 1) {
        history.back();
      } else {
        location.href = '/shizu/';
      }
    });
  }
})();
