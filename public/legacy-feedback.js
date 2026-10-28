
$(document).ready(function () {
    $('#feedback-form').on('submit', function (e) {
      e.preventDefault();
  
      let isValid = true;
      const name = $('#name').val().trim();
      const email = $('#email').val().trim();
      const message = $('#message').val().trim();
  
     
      if (!name) {
        $('#name').attr('aria-invalid', 'true');
        isValid = false;
      } else {
        $('#name').removeAttr('aria-invalid');
      }
  
      if (!email || !email.includes('@')) {
        $('#email').attr('aria-invalid', 'true');
        isValid = false;
      } else {
        $('#email').removeAttr('aria-invalid');
      }
  
      if (!message) {
        $('#message').attr('aria-invalid', 'true');
        isValid = false;
      } else {
        $('#message').removeAttr('aria-invalid');
      }
  
      if (isValid) {
        alert('Feedback submitted successfully via jQuery!');
        this.reset();
      }
    });
  });