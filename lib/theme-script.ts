export const THEME_KEY = "unho.theme";
export const BG_KEY = "unho.bg";

/** <head>에서 바로 실행되는 스크립트: 저장된 테마를 그리기 전에 적용합니다. */
export const THEME_BOOT_SCRIPT = `(function(){try{var d=document.documentElement,t=localStorage.getItem("unho.theme"),b=localStorage.getItem("unho.bg");if(t==="modern"||t==="colorful"||t==="dark")d.setAttribute("data-theme",t);if(b==="solid"||b==="stripe")d.setAttribute("data-bg",b)}catch(e){}})()`;
