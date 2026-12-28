import {init} from './main.js';
const D=id=>'data:font/woff2;base64,'+id;
import archivo from '../fonts/archivo.woff2';import fell from '../fonts/im-fell-dw-pica-latin-400-normal.woff2';import felli from '../fonts/im-fell-dw-pica-latin-400-italic.woff2';import olds from '../fonts/old-standard-tt-latin-400-normal.woff2';import oldsi from '../fonts/old-standard-tt-latin-400-italic.woff2';
const cv=document.getElementById('stage');
window.ready=init(cv,{fonts:{archivo,fell,felli,olds,oldsi},scale:window.SCALE||1}).then(m=>{window.M=m;return m.DUR});
window.grab=(t,q=.97)=>{window.M.frame(t);return cv.toDataURL('image/jpeg',q).slice(23)};
