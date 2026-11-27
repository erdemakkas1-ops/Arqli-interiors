// before the first paint: reveals run only with JS and motion allowed
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('js');
