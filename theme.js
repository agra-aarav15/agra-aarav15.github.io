/* runs before first paint: flags JS, restores the saved theme */
(function(){var d=document.documentElement;d.classList.add('js','is-loading');
try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'){d.dataset.theme=t}}catch(e){}})();
