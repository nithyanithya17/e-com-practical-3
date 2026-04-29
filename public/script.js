// ============================================================
// script.js — Client-side form handling & validation
// ============================================================

(function () {
  'use strict';

  const form       = document.getElementById('queryForm');
  const submitBtn  = document.getElementById('submitBtn');
  const btnText    = submitBtn.querySelector('.btn-text');
  const btnSpinner = submitBtn.querySelector('.btn-spinner');
  const alertOk    = document.getElementById('alert-success');
  const alertErr   = document.getElementById('alert-error');
  const errMsg     = document.getElementById('error-message');
  const charCount  = document.getElementById('charCount');
  const messageBox = document.getElementById('message');

  // ----- Character counter -----
  messageBox.addEventListener('input', () => {
    const len = messageBox.value.length;
    charCount.textContent = len;
    charCount.style.color = len > 950 ? '#dc2626' : '';
    if (len > 1000) messageBox.value = messageBox.value.slice(0, 1000);
  });

  // ----- Inline validation helpers -----
  function setError(field, msg) {
    const input = document.getElementById(field);
    const span  = document.getElementById(`${field}-error`);
    if (input)  input.classList.add('is-invalid');
    if (span)   span.textContent = msg;
  }

  function clearError(field) {
    const input = document.getElementById(field);
    const span  = document.getElementById(`${field}-error`);
    if (input)  input.classList.remove('is-invalid');
    if (span)   span.textContent = '';
  }

  ['firstName', 'lastName', 'email', 'subject', 'message'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => clearError(id));
    if (el) el.addEventListener('change', () => clearError(id));
  });

  function validateForm(data) {
    let valid = true;

    if (!data.firstName.trim()) {
      setError('firstName', 'First name is required.');
      valid = false;
    }
    if (!data.lastName.trim()) {
      setError('lastName', 'Last name is required.');
      valid = false;
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email.trim()) {
      setError('email', 'Email address is required.');
      valid = false;
    } else if (!emailRe.test(data.email)) {
      setError('email', 'Please enter a valid email address.');
      valid = false;
    }
    if (!data.subject) {
      setError('subject', 'Please select a subject.');
      valid = false;
    }
    if (!data.message.trim()) {
      setError('message', 'Message is required.');
      valid = false;
    } else if (data.message.trim().length < 10) {
      setError('message', 'Message must be at least 10 characters.');
      valid = false;
    }

    return valid;
  }

  // ----- Form submit -----
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Hide previous alerts
    alertOk.hidden = true;
    alertErr.hidden = true;

    const data = {
      firstName:   form.firstName.value,
      lastName:    form.lastName.value,
      email:       form.email.value,
      phone:       form.phone.value,
      orderNumber: form.orderNumber.value,
      subject:     form.subject.value,
      message:     form.message.value,
    };

    if (!validateForm(data)) return;

    // Show loading state
    submitBtn.disabled  = true;
    btnText.hidden      = true;
    btnSpinner.hidden   = false;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        alertOk.hidden = false;
        form.reset();
        charCount.textContent = '0';
        alertOk.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        errMsg.textContent = json.message || 'Submission failed. Please try again.';
        alertErr.hidden = false;
        alertErr.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } catch (_err) {
      errMsg.textContent = 'Network error. Please check your connection and try again.';
      alertErr.hidden = false;
      alertErr.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } finally {
      submitBtn.disabled = false;
      btnText.hidden     = false;
      btnSpinner.hidden  = true;
    }
  });
})();
