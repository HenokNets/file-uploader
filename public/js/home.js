const modal = document.getElementById('edit-modal');

if (modal) {
  const form      = document.getElementById('edit-form');
  const nameInput = document.getElementById('edit-name');


  if (modal.hasAttribute('data-open')) {
    modal.showModal();
  }

  document.querySelectorAll('.edit-btn').forEach((button) => {
    button.addEventListener('click', () => {
      form.action    = `/folders/${button.dataset.id}/update`;
      nameInput.value = button.dataset.name;
      modal.showModal();
      window.setTimeout(() => nameInput.select(), 50);
    });
  });

  const closeModal = () => modal.close();
  document.getElementById('edit-cancel')?.addEventListener('click', closeModal);
  document.getElementById('edit-cancel-secondary')?.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  modal.addEventListener('close', () => {
    modal.querySelector('.alert')?.remove();
    modal.removeAttribute('data-open');
    form.action      = '';
    nameInput.value  = '';
  });
}