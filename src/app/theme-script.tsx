/** Runs before paint so dark mode never flashes white. */
export function ThemeScript() {
  const js = `(function(){try{var t=localStorage.getItem('dinort-theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
