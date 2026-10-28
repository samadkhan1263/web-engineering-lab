import { getRequired } from './utils.js';

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

const form = getRequired<HTMLFormElement>('#feedback-form');
const formStatus = getRequired<HTMLParagraphElement>('#form-status');

function groupOf(field: FieldElement): FieldElement[] {
  return Array.from(form.querySelectorAll<FieldElement>(`[name="${field.name}"]`));
}

function errorFor(field: FieldElement): HTMLElement {
  return getRequired<HTMLElement>(`#${field.name}-error`);
}

function setError(field: FieldElement, message: string): void {
  groupOf(field).forEach((f) => f.setAttribute('aria-invalid', 'true'));
  errorFor(field).textContent = message;
}

function clearError(field: FieldElement): void {
  groupOf(field).forEach((f) => f.removeAttribute('aria-invalid'));
  errorFor(field).textContent = '';
}

function isValidEmail(value: string): boolean {
  return /^\S+@\S+\.\S+$/.test(value);
}

function isFieldElement(target: EventTarget | null): target is FieldElement {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

function validate(): FieldElement | null {
  const name = getRequired<HTMLInputElement>('#name');
  const email = getRequired<HTMLInputElement>('#email');
  const topic = getRequired<HTMLInputElement>('#topic-lectures');
  const message = getRequired<HTMLTextAreaElement>('#message');

  [name, email, topic, message].forEach(clearError);

  const problems: Array<[FieldElement, string]> = [];
  if (name.value.trim() === '') problems.push([name, 'Please enter your name.']);

  const emailValue = email.value.trim();
  if (emailValue === '') problems.push([email, 'Please enter your email.']);
  else if (!isValidEmail(emailValue)) problems.push([email, 'Please enter a valid email address.']);

  if (form.querySelector('input[name="topic"]:checked') === null) {
    problems.push([topic, 'Please choose a topic.']);
  }
  if (message.value.trim() === '') problems.push([message, 'Please enter a message.']);

  problems.forEach(([field, text]) => setError(field, text));
  const [first] = problems;
  return first ? first[0] : null;
}

form.addEventListener('submit', (event: SubmitEvent) => {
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

function clearOnEdit(event: Event): void {
  if (isFieldElement(event.target)) clearError(event.target);
}
form.addEventListener('input', clearOnEdit);
form.addEventListener('change', clearOnEdit);