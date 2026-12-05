/* assets/script.js */
document.addEventListener('DOMContentLoaded', () => {
    // Add micro-interactions and initializations here
    console.log('Logistics System Initialized');

    // Handle form submissions elegantly (example setup for AJAX if needed later)
    const forms = document.querySelectorAll('.ajax-form');
    forms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            // Can be expanded to use fetch API for smoother UX without page reloads
        });
    });
});
