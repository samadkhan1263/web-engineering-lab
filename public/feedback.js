import { getRequired } from './utils.js';
const form = getRequired('#feedback-form');
const formStatus = getRequired('#form-status');
function groupOf(field) {
    return Array.from(form.querySelectorAll(`[name="${field.name}"]`));
}
function errorFor(field) {
    return getRequired(`#${field.name}-error`);
}
function setError(field, message) {
    groupOf(field).forEach((f) => f.setAttribute('aria-invalid', 'true'));
    errorFor(field).textContent = message;
}
function clearError(field) {
    groupOf(field).forEach((f) => f.removeAttribute('aria-invalid'));
    errorFor(field).textContent = '';
}
function isValidEmail(value) {
    return /^\S+@\S+\.\S+$/.test(value);
}
function isFieldElement(target) {
    return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}
function validate() {
    const name = getRequired('#name');
    const email = getRequired('#email');
    const topic = getRequired('#topic-lectures');
    const message = getRequired('#message');
    [name, email, topic, message].forEach(clearError);
    const problems = [];
    if (name.value.trim() === '')
        problems.push([name, 'Please enter your name.']);
    const emailValue = email.value.trim();
    if (emailValue === '')
        problems.push([email, 'Please enter your email.']);
    else if (!isValidEmail(emailValue))
        problems.push([email, 'Please enter a valid email address.']);
    if (form.querySelector('input[name="topic"]:checked') === null) {
        problems.push([topic, 'Please choose a topic.']);
    }
    if (message.value.trim() === '')
        problems.push([message, 'Please enter a message.']);
    problems.forEach(([field, text]) => setError(field, text));
    const [first] = problems;
    return first ? first[0] : null;
}
form.addEventListener('submit', (event) => {
    event.preventDefault();
    const firstInvalid = validate();
    if (firstInvalid !== null) {
        formStatus.textContent = 'Please fix the errors above.';
        firstInvalid.focus();
        return;
    }
    formStatus.textContent = 'Thank you for your feedback!';
    form.reset();
});
function clearOnEdit(event) {
    if (isFieldElement(event.target))
        clearError(event.target);
}
form.addEventListener('input', clearOnEdit);
form.addEventListener('change', clearOnEdit);
