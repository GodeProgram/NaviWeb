// Animación de la escena: fuego (WebGL), pavesas, nieve, resplandor y reloj.
const $ = (id) => document.getElementById(id);

const VERTICE = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAGMENTO = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res; uniform float t; uniform float k;
float azar(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(azar(i),azar(i+vec2(1,0)),f.x),mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*ruido(p); p=p*2.03+vec2(17.,9.); a*=.5; } return v; }
// Densidad de una lengua de fuego con base en x=0,y=0
float lengua(vec2 p,float alto,float ancho,float s){
  float y=p.y/alto;
  float n=fbm(vec2(p.x*3.2+s,p.y*2.4-t*1.55));
  float m=fbm(vec2(p.x*6.+s*2.,p.y*4.6-t*2.5));
  float x=p.x+(n-.47)*.75*y+(m-.47)*.22*y;
  float w=ancho*(1.-y*.82)*smoothstep(-.12,.16,y);
  float d=1.-abs(x)/max(w,.001);
  return clamp(d,0.,1.)*smoothstep(1.1,.35,y+(m-.45)*.9);
}
void main(){
  vec2 u=gl_FragCoord.xy/res; vec2 p=vec2((u.x-.5)*res.x/res.y,u.y-.13);
  float h=mix(.2,1.,k);
  float d=lengua(p,.86*h,.36,0.);
  d=max(d,lengua(p-vec2(-.25,0.),.6*h,.24,31.));
  d=max(d,lengua(p-vec2(.27,0.),.66*h,.25,67.));
  d=max(d,lengua(p-vec2(.09,0.),.74*h,.2,95.));
  d*=mix(.55,1.,k);
  vec3 c=mix(vec3(.75,.1,.01),vec3(1.,.42,.05),smoothstep(.05,.35,d));
  c=mix(c,vec3(1.,.77,.27),smoothstep(.3,.62,d));
  c=mix(c,vec3(1.,.96,.76),smoothstep(.6,.98,d));
  float a=smoothstep(.02,.3,d);
  float brasa=exp(-pow(p.x/.45,2.)*2.-pow((p.y-.02)/.1,2.))*(.45+.4*ruido(vec2(p.x*9.,t*.7)));
  vec3 sal=c*a+vec3(1.,.3,.05)*brasa*(1.-a);
  gl_FragColor=vec4(sal,clamp(a+brasa*.6,0.,1.));
}`;

function crearFuego(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]].forEach(([tipo, codigo]) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, codigo);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = (nombre) => gl.getUniformLocation(prog, nombre);
  const uT = u('t'), uK = u('k');
  gl.uniform2f(u('res'), canvas.width, canvas.height);
  return (t, k) => {
    gl.uniform1f(uT, t % 600); // sin esto, el ruido pierde precisión tras horas encendido
    gl.uniform1f(uK, k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

function crearNieve(canvas) {
  const c = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const copos = Array.from({ length: 110 }, () => {
    const z = Math.random();
    return { x: Math.random() * W, y: Math.random() * H, r: 0.8 + z * 2.4, v: 16 + z * 34, f: Math.random() * 6.3 };
  });
  return (t, dt) => {
    c.clearRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.beginPath();
    copos.forEach((p) => {
      p.y += p.v * dt;
      if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; }
      const x = p.x + Math.sin(t * 0.7 + p.f) * 12;
      c.moveTo(x + p.r, p.y);
      c.arc(x, p.y, p.r, 0, 6.3);
    });
    c.fill();
  };
}

function crearPavesas(canvas) {
  const c = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  let vivas = [];
  return (t, dt, k) => {
    c.clearRect(0, 0, W, H);
    if (Math.random() < dt * 7 * k) vivas.push({ x: W / 2 + (Math.random() - 0.5) * 190, y: H - 80, v: 70 + Math.random() * 90, f: Math.random() * 6.3, e: 0, m: 1.2 + Math.random() * 1.2 });
    vivas = vivas.filter((p) => (p.e += dt) < p.m);
    vivas.forEach((p) => {
      p.y -= p.v * dt;
      c.globalAlpha = 1 - p.e / p.m;
      c.fillStyle = '#ffc066';
      c.beginPath();
      c.arc(p.x + Math.sin(p.e * 5 + p.f) * 11, p.y, 1.9, 0, 6.3);
      c.fill();
    });
    c.globalAlpha = 1;
  };
}

export function iniciarEscena() {
  const escena = $('escena');
  const resplandor = $('resplandor');
  const fuego = crearFuego($('fuego'));
  const nieve = crearNieve($('nieve'));
  const pavesas = crearPavesas($('pavesas'));
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let escala = 1;
  const ajustar = () => { escala = Math.max(innerWidth / 1920, innerHeight / 1080); colocar(0); };
  // Un vaivén lentísimo de pocos píxeles, para no marcar pantallas OLED.
  const colocar = (t) => {
    const dx = quieto ? 0 : Math.sin(t / 97) * 9;
    const dy = quieto ? 0 : Math.sin(t / 71) * 5;
    escena.style.transform = `translate(-50%,-50%) scale(${escala * 1.02}) translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px)`;
  };
  addEventListener('resize', ajustar);
  ajustar();

  const reloj = () => {
    const d = new Date();
    const m = d.getMinutes() + d.getSeconds() / 60;
    $('aguja-m').setAttribute('transform', `rotate(${m * 6} 960 235)`);
    $('aguja-h').setAttribute('transform', `rotate(${(d.getHours() % 12) * 30 + m / 2} 960 235)`);
  };
  reloj();
  setInterval(reloj, 5000);

  let objetivo = 0, k = 0, antes = 0, ultimoVaiven = 0;
  const cuadro = (ms) => {
    requestAnimationFrame(cuadro);
    if (ms - antes < 30) return; // ~30 fps bastan y alivian a la tele
    const dt = Math.min(0.1, (ms - antes) / 1000);
    const t = ms / 1000;
    antes = ms;
    k += (objetivo - k) * Math.min(1, dt * 0.9);
    if (fuego) fuego(t, k);
    pavesas(t, dt, k);
    nieve(t, dt);
    const temblor = Math.sin(t * 7.3) * 0.04 + Math.sin(t * 11.9 + 1) * 0.035 + Math.sin(t * 2.7) * 0.05;
    resplandor.style.opacity = (0.1 + k * (0.76 + (quieto ? 0 : temblor))).toFixed(3);
    if (t - ultimoVaiven > 0.5) { ultimoVaiven = t; colocar(t); }
  };
  requestAnimationFrame(cuadro);

  return {
    encender() { objetivo = 1; document.documentElement.classList.add('encendida'); },
  };
}
