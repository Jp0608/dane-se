import{c as e,d as t,f as n,i as r,t as i}from"./rolagem-DOWOWkdk.js";async function a(e,t,{alpha:n=!0}={}){let r=e.getContext(`webgl2`,{alpha:n,premultipliedAlpha:!0,antialias:!1,powerPreference:`high-performance`});if(!r)return null;let i=(e,t)=>{let n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n},a=r.createProgram();r.attachShader(a,i(r.VERTEX_SHADER,`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`));let o=i(r.FRAGMENT_SHADER,`#version 300 es
precision highp float;
`+t);r.attachShader(a,o),r.bindAttribLocation(a,0,`p`),r.linkProgram(a);let s=r.getExtension(`KHR_parallel_shader_compile`);if(s)for(;!r.isContextLost()&&!r.getProgramParameter(a,s.COMPLETION_STATUS_KHR);)await new Promise(e=>setTimeout(e,40));if(!r.getProgramParameter(a,r.LINK_STATUS))throw Error(r.getProgramInfoLog(a)||r.getShaderInfoLog(o));r.useProgram(a),r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,2,r.FLOAT,!1,0,0);let c={},l=e=>c[e]??=r.getUniformLocation(a,e),u=0;return{gl:r,u1:(e,t)=>r.uniform1f(l(e),t),u2:(e,t,n)=>r.uniform2f(l(e),t,n),u3:(e,t,n,i)=>r.uniform3f(l(e),t,n,i),u4:(e,t,n,i,a)=>r.uniform4f(l(e),t,n,i,a),u4v:(e,t)=>r.uniform4fv(l(e),t),textura(e,{filtro:t=r.LINEAR,mip:n=!1,premult:i=!1}={}){let a=r.createTexture(),o=u++;return r.uniform1i(l(e),o),r.activeTexture(r.TEXTURE0+o),r.bindTexture(r.TEXTURE_2D,a),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,n?r.LINEAR_MIPMAP_LINEAR:t),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,t),{imagem(e){r.activeTexture(r.TEXTURE0+o),r.bindTexture(r.TEXTURE_2D,a),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,e),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n&&r.generateMipmap(r.TEXTURE_2D)},dados(e,t,n){r.activeTexture(r.TEXTURE0+o),r.bindTexture(r.TEXTURE_2D,a),r.pixelStorei(r.UNPACK_ALIGNMENT,1),r.texImage2D(r.TEXTURE_2D,0,r.R8,t,n,0,r.RED,r.UNSIGNED_BYTE,e)}}},tamanho(t,n){(e.width!==t||e.height!==n)&&(e.width=t,e.height=n),r.viewport(0,0,t,n)},desenha(){r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.drawArrays(r.TRIANGLES,0,3)}}}var o=[[.135,.052,.036],[.335,.118,.026],[.545,.03,.02],[.652,.102,.03],[.905,.066,.04]],s=o.length*3+1,c=`
in vec2 uv; out vec4 cor;
uniform vec2 uTam; uniform vec2 uLetraO; uniform vec2 uLetraT; uniform float uEsc; uniform sampler2D tLetra; uniform vec4 uB[${s}]; uniform float uT;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 h22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return .5 * n2(p) + .3 * n2(p * 2.03 + 3.1) + .2 * n2(p * 4.07 - 1.7); }
float suaveMin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * h * k / 6.; }
float mapa(vec3 p){ float d = 1e5; for (int i = 0; i < ${s}; i++) { vec4 b = uB[i]; if (b.z < .5) continue; d = suaveMin(d, length(p - vec3(b.xy, 0.)) - b.z, 24. * uEsc + b.z * .42); } return d; }
float plano(vec2 p){ return mapa(vec3(p, 0.)); }
vec3 normal(vec3 p){ float e = 1.2 * uEsc; return normalize(vec3(mapa(p+vec3(e,0,0))-mapa(p-vec3(e,0,0)), mapa(p+vec3(0,e,0))-mapa(p-vec3(0,e,0)), mapa(p+vec3(0,0,e))-mapa(p-vec3(0,0,e)))); }
// o letreiro branco, em cor já multiplicada pelo alfa
vec4 letra(vec2 px){ vec2 q = (px - uLetraO) / uLetraT; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return vec4(0.); return texture(tLetra, q); }
vec3 mata(vec2 px, bool brilho){ return vec3(.043, .039, .043); }
vec3 ceu(vec3 d){
  // o que a gota reflete: a clareira fria no alto à esquerda e um recorte de luz à direita
  vec2 j = (d.xy - vec2(-.60, -.50)) / vec2(.20, .24);
  float jan = 1. - smoothstep(.82, 1.06, pow(pow(abs(j.x), 3.2) + pow(abs(j.y), 3.2), 1. / 3.2));
  float dir = smoothstep(.60, .84, d.x) * (1. - smoothstep(.30, .62, abs(d.y - .05)));
  return vec3(.86, .93, 1.) * (jan * .95 + dir * .3 + .06 * smoothstep(.2, -.8, d.y));
}
void main(){
  vec2 px = vec2(uv.x, 1. - uv.y) * uTam;
  vec4 l = letra(px);
  vec3 c = mata(px, true) * (1. - l.a) + l.rgb;
  float d0 = plano(px);
  // luz âmbar que a gota joga na mata e nas letras
  float ds = plano(px - vec2(10., 16.) * uEsc);
  c += vec3(.94, .05, .48) * .16 * smoothstep(26. * uEsc, -30. * uEsc, ds) * (1. - smoothstep(-2. * uEsc, 2. * uEsc, -d0));
  if (d0 < 2. * uEsc) {
    float z = 0., R = 120. * uEsc; vec3 ro = vec3(px, R); bool bateu = false;
    for (int i = 0; i < 40; i++) { float d = mapa(ro); if (d < .25 * uEsc) { bateu = true; break; } ro.z -= d * .92; if (ro.z < -4.) break; }
    if (bateu) {
      vec3 n = normal(ro); vec3 v = vec3(0, 0, 1); z = max(ro.z, 0.);
      float nv = clamp(dot(n, v), 0., 1.);
      float fres = .04 + .96 * pow(1. - nv, 3.6);
      // atravessa a gota: entra pela frente, sai por trás e cai na mata (um canal por desvio nas letras: o arco-íris da borda)
      float gr = 2. * z;
      vec2 base = -n.xy * z * 1.42 - n.xy * (1. - nv) * 26. * uEsc;
      vec4 lr = letra(px + base * .965), lg = letra(px + base), lb = letra(px + base * 1.04);
      vec3 atras = vec3(lr.r, lg.g, lb.b) * .9 + mata(px + base, false) * (1. - vec3(lr.a, lg.a, lb.a));
      vec3 absorve = exp(-(gr / (uEsc * 120.)) * vec3(.12, 2.6, 1.05) - vec3(.02, .7, .3));
      vec3 cg = atras * absorve * 1.25;
      // na mata escura quase não vem luz de trás: o corpo do chá acende âmbar, mais no meio (onde o vidro é mais fundo)
      cg += vec3(.8, .03, .38) * (.16 + .2 * smoothstep(.2, .95, nv)) * (1. - .6 * lg.a);
      // fundo da gota acende do lado oposto à luz
      float caus = pow(clamp(dot(normalize(vec3(n.xy, .35)), normalize(vec3(.55, .72, .42))), 0., 1.), 3.2);
      cg += vec3(1., .25, .62) * caus * .42 * (1. - .75 * lg.a);
      cg *= mix(.42, 1., smoothstep(.0, .46, nv));
      vec3 r = reflect(-v, n);
      cg += ceu(r) * (.3 + fres);
      float sp = pow(max(0., dot(r, normalize(vec3(.46, .58, .66)))), 60.); cg += vec3(1., .85, .95) * sp * .5;
      cg += vec3(.86, .93, .9) * fres * .14;
      c = mix(c, cg, smoothstep(1.2 * uEsc, -1.2 * uEsc, d0));
    }
  }
  cor = vec4(c + (h2(px + fract(uT)) - .5) / 255., 1.);
}`;async function l(l){let u=l.querySelector(`.rodape__fundo`),d=l.querySelector(`.rodape__nome`),f=d.querySelector(`svg`),p;try{p=await a(u,c)}catch(e){return console.error(e),null}if(!p)return null;let m=p.textura(`tLetra`,{premult:!0}),h=new Path2D(f.querySelector(`path`).getAttribute(`d`)),g=f.viewBox.baseVal,_=0,v=0,y=1,b=[0,0],x=[1,1],S=!1,C=``,w=null,T=[],E=new Float32Array(s*4),D={x:-1e4,y:-1e4,vx:0,vy:0,dentro:0,px:0,py:0};function O(e,t,n){let r=`${e}x${t}`;if(r===C)return;C=r;let i=document.createElement(`canvas`);i.width=e,i.height=t;let a=i.getContext(`2d`);a.setTransform(n,0,0,n,0,0),a.fillStyle=`#fff`,a.fill(h,`evenodd`),m.imagem(i),w=i}function k(){let e=u.getBoundingClientRect(),t=f.getBoundingClientRect();if(!e.width)return;y=n(1.5),_=e.width,v=e.height,p.tamanho(Math.round(_*y),Math.round(v*y));let r=t.width/g.width;b=[t.left-e.left,t.top-e.top],x=[t.width,t.height],O(Math.round(x[0]*y),Math.round(x[1]*y),r*y),T.length=0;for(let[e,n,r]of o){let i=b[0]+e*t.width,a=b[1]+n*t.width,o=r*t.width;T.push({hx:i,hy:a,x:i,y:a,vx:0,vy:0,r:o,solto:.16,mola:70},{hx:i,hy:a,x:i,y:a,vx:0,vy:0,r:o*.74,solto:1,mola:17},{hx:i,hy:a,x:i,y:a,vx:0,vy:0,r:o*.56,solto:1.5,mola:11})}}k(),d.classList.add(`vivo`),l.classList.add(`vivo`),addEventListener(`resize`,k);let A=e=>{let t=u.getBoundingClientRect();D.x=e.clientX-t.left,D.y=e.clientY-t.top};return addEventListener(`pointermove`,e=>{S&&A(e)},{passive:!0}),addEventListener(`pointerdown`,e=>{S&&(A(e),D.px=D.x,D.py=D.y)},{passive:!0}),r(l,()=>{S=!0,k()},()=>{S=!1},`0%`),i((n,r)=>{if(!S||!_)return;let i=t((D.x-D.px)/Math.max(r,.008),-1600,1600),a=t((D.y-D.py)/Math.max(r,.008),-1600,1600);D.vx+=(i-D.vx)*.35,D.vy+=(a-D.vy)*.35,D.px=D.x,D.py=D.y;let o=1e9,s=r/2;for(let t=0;t<2;t++)for(let t of T){let r=D.x-t.x,i=D.y-t.y,a=Math.hypot(r,i),o=t.r*1.35+_/1290*62;if(a<o){let e=(1-a/o)*t.solto;t.vx+=(D.vx*5.2+r*34)*e*s,t.vy+=(D.vy*5.2+i*34)*e*s}let c=e?0:Math.sin(n*.8+t.hx)*1.2*(t.solto>.5);t.vx+=(t.hx+c-t.x)*t.mola*s,t.vy+=(t.hy+c*1.4-t.y)*t.mola*s;let l=Math.exp(-(t.solto>.5?4.1:7.5)*s);t.vx*=l,t.vy*=l,t.x+=t.vx*s,t.y+=t.vy*s}T.forEach((e,t)=>{o=Math.min(o,Math.hypot(D.x-e.x,D.y-e.y)-e.r),E.set([e.x*y,e.y*y,e.r*y,0],t*4)});let c=t(1-o/(54*_/1290));D.dentro+=(c-D.dentro)*(1-Math.exp(-9*r)),E.set([D.x*y,D.y*y,D.dentro*25*(_/1290)*y,0],T.length*4),p.u2(`uTam`,u.width,u.height),p.u2(`uLetraO`,b[0]*y,b[1]*y),p.u2(`uLetraT`,x[0]*y,x[1]*y),p.u1(`uEsc`,y*Math.max(.42,_/1290)),p.u1(`uT`,e?6:n%600),p.u4v(`uB`,E),p.desenha()}),{bolas:T,rato:D,get textura(){return w}}}export{l as criaGotas};