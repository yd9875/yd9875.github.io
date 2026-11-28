window.addEventListener('DOMContentLoaded', () => {
  const linksByHeading = new Map();

  for (const link of document.querySelectorAll('#TableOfContents a[href^="#"]')) {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (heading) linksByHeading.set(heading, link);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      linksByHeading.get(entry.target).classList.toggle('active', entry.isIntersecting);
    }
  });

  for (const heading of linksByHeading.keys()) observer.observe(heading);
});
