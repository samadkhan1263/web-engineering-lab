# Legacy notes: jQuery to native JavaScript

## Six jQuery calls and their native equivalents

| jQuery                              | Native JavaScript                                   |
| ----------------------------------- | --------------------------------------------------- |
| `$('#feedback-form')`               | `document.getElementById('feedback-form')`          |
| `$('input, textarea')`              | `document.querySelectorAll('input, textarea')`      |
| `$form.on('submit', fn)`            | `form.addEventListener('submit', fn)`               |
| `$el.addClass('x')` / `.removeClass('x')` | `el.classList.add('x')` / `el.classList.remove('x')` |
| `$el.attr('aria-invalid', 'true')` / `.removeAttr('aria-invalid')` | `el.setAttribute('aria-invalid', 'true')` / `el.removeAttribute('aria-invalid')` |
| `$el.text('Hello')`                 | `el.textContent = 'Hello'`                          |

## Three legacy smells in legacy-feedback.js

1. **Heavy global dependency.** The page downloads all of jQuery (around 85 KB) and relies on a global `$` for a handful of DOM calls that browsers now do natively.
2. **Outdated idioms.** It uses `var`, `$.trim()` (deprecated in jQuery 3.5), a ready-wrapper `$(function(){})`, and `$form[0]` to escape back to the real DOM element.
3. **Stringly-typed selectors.** Building ids with `'#' + $field.attr('id') + '-error'` has no type checking, and a typo silently matches nothing instead of throwing an error.
## Task 6: two strict-mode errors

1. `src/main.ts(10,1): error TS18047: 'tbody' is possibly 'null'.`
   Why: `querySelector` returns `null` when nothing matches, and strict mode makes me handle that case before using `tbody`.

2. `src/main.ts(11,31): error TS2339: Property 'closest' does not exist on type 'EventTarget'.`
   Why: `event.target` is typed as the generic `EventTarget`, which has no `closest()` method, so I must first narrow it to an `Element`.c