// 網站版專用：把「下載圖片」接到一般瀏覽器的下載。
window.claude={use:async n=>n!=='downloads'?null:{save:async({filename,data})=>{
 const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);}}};
