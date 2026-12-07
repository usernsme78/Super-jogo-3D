import * as THREE from 'three';
import { createClient } from '@supabase/supabase-js';
import './style.css';

// Configure estes dados depois de criar um projeto gratuito no Supabase.
const SUPABASE_URL = 'https://xyowotnalskadgadjeou.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_EIfj9J0-A3n23AtjPtQzbA_7ZtC55b3';
const onlineReady = SUPABASE_URL.startsWith('https://') && SUPABASE_ANON_KEY.startsWith('sb_publishable_');
const supabase = onlineReady ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#071426');
scene.fog = new THREE.Fog('#071426', 15, 48);
const camera = new THREE.PerspectiveCamera(48, innerWidth/innerHeight, .1, 100);
camera.position.set(0,8,12);
const renderer = new THREE.WebGLRenderer({canvas:$('game'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
scene.add(new THREE.HemisphereLight(0x9ccfff,0x152238,2));
const sun = new THREE.DirectionalLight(0xffffff,3);
sun.position.set(5,10,6);sun.castShadow=true;scene.add(sun);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:'#142b43',roughness:.85}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const grid = new THREE.GridHelper(80,80,0x31516c,0x203c55);grid.position.y=.012;scene.add(grid);
for(let i=0;i<16;i++){
  const a=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,1.2),new THREE.MeshStandardMaterial({color:i%2?'#1a4260':'#18334e',roughness:.6}));
  a.position.set(Math.sin(i*2.4)*13,.6,Math.cos(i*2.4)*13);a.castShadow=true;a.receiveShadow=true;scene.add(a);
}
function makeCrew(color){
 const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color,roughness:.38,metalness:.08});
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.75,6,12),mat);body.position.y=.78;body.castShadow=true;g.add(body);
 const visor=new THREE.Mesh(new THREE.SphereGeometry(.32,24,16),new THREE.MeshStandardMaterial({color:'#a9e8ff',metalness:.35,roughness:.18}));
 visor.scale.set(1.15,.72,.35);visor.position.set(0,1.12,.405);g.add(visor);
 const shine=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),new THREE.MeshBasicMaterial({color:'#ffffff'}));shine.position.set(-.12,1.22,.52);g.add(shine);
 const pack=new THREE.Mesh(new THREE.BoxGeometry(.28,.55,.3),mat);pack.position.set(0,.78,-.48);g.add(pack);
 return g;
}
let myCrew=makeCrew($('playerColor').value);scene.add(myCrew);myCrew.position.set(0,0,0);
const otherCrews=new Map();
let roomCode=null, channel=null, players={}, gameStarted=false;
$('connection').textContent=onlineReady?'Conectando ao serviço online':'Modo demonstração';
function show(which){['authPanel','home','lobby','gamePanel'].forEach(id=>$(id).classList.toggle('hidden',id!==which));}
function playerInfo(){return {id:sessionId,name:$('playerName').value.trim().slice(0,14)||'Tripulante',color:$('playerColor').value,x:myCrew.position.x,z:myCrew.position.z};}
let sessionId=null;
let currentUser=null;
async function loadProfile(user){
 currentUser=user;sessionId=user.id;
 const {data:profile,error}=await supabase.from('profiles').select('display_name,color').eq('id',user.id).maybeSingle();
 if(error) console.warn('Perfil:',error.message);
 if(profile){$('playerName').value=profile.display_name||'Tripulante';$('authName').value=profile.display_name||'';$('playerColor').value=profile.color||'#27a8ff';}
 const old=myCrew.position.clone();scene.remove(myCrew);myCrew=makeCrew($('playerColor').value);myCrew.position.copy(old);scene.add(myCrew);
 $('connection').textContent='Conta conectada';show('home');
}
function authMessage(message){$('authNotice').textContent=message;}
async function signIn(){
 if(!onlineReady){authMessage('Serviço online não configurado.');return;}
 const email=$('authEmail').value.trim(),password=$('authPassword').value;
 if(!email||!password){authMessage('Informe e-mail e senha.');return;}
 $('signIn').disabled=$('signUp').disabled=true;
 const {data,error}=await supabase.auth.signInWithPassword({email,password});
 $('signIn').disabled=$('signUp').disabled=false;
 if(error){authMessage('Não foi possível entrar: '+error.message);return;}
 await loadProfile(data.user);
}
async function signUp(){
 if(!onlineReady){authMessage('Serviço online não configurado.');return;}
 const email=$('authEmail').value.trim(),password=$('authPassword').value,name=$('authName').value.trim().slice(0,14)||'Tripulante';
 if(!email||!password){authMessage('Informe e-mail e senha.');return;}
 if(password.length<6){authMessage('A senha precisa ter pelo menos 6 caracteres.');return;}
 $('signIn').disabled=$('signUp').disabled=true;
 const {data,error}=await supabase.auth.signUp({email,password,options:{data:{display_name:name}}});
 $('signIn').disabled=$('signUp').disabled=false;
 if(error){authMessage('Não foi possível criar a conta: '+error.message);return;}
 if(data.session){await loadProfile(data.user);}else{authMessage('Conta criada. Verifique seu e-mail para confirmar e depois entre.');}
}
$('signIn').onclick=signIn;$('signUp').onclick=signUp;
$('signOut').onclick=async()=>{if(channel)await supabase.removeChannel(channel);await supabase.auth.signOut();currentUser=null;sessionId=null;players={};show('authPanel');$('connection').textContent='Desconectado';};
if(onlineReady){supabase.auth.getSession().then(({data})=>{if(data.session)loadProfile(data.session.user);else show('authPanel');});supabase.auth.onAuthStateChange((_event,session)=>{if(session&&!currentUser)loadProfile(session.user);});}else{show('authPanel');authMessage('Configure a conexão do Supabase para ativar contas.');}
function renderPlayers(){
 const list=$('players');list.innerHTML='';
 Object.values(players).forEach(p=>{const d=document.createElement('div');d.className='player';d.textContent=(p.id===sessionId?'Você: ':'')+p.name;d.style.borderLeft='5px solid '+p.color;list.appendChild(d);});
 if(!Object.keys(players).length)list.textContent='Aguardando jogadores...';
}
function addRemote(p){
 if(p.id===sessionId)return;
 let obj=otherCrews.get(p.id);
 if(!obj){obj=makeCrew(p.color||'#ff4d4d');scene.add(obj);otherCrews.set(p.id,obj);}
 obj.position.set(p.x||0,0,p.z||0);
}
async function connectRoom(code, create=false){
 if(!onlineReady){$('notice').textContent='O protótipo está funcionando localmente. Para jogar online, configure a URL e a chave pública do Supabase em src/main.js.';return false;}
 if(channel){await supabase.removeChannel(channel);channel=null;}
 roomCode=code;players={};players[sessionId]=playerInfo();
 channel=supabase.channel('room-'+code,{config:{presence:{key:sessionId},broadcast:{self:false}}});
 channel.on('presence',{event:'sync'},()=>{const state=channel.presenceState();Object.values(state).flat().forEach(p=>{players[p.id]=p;addRemote(p);});renderPlayers();});
 channel.on('broadcast',{event:'move'},({payload})=>{players[payload.id]=payload;addRemote(payload);});
 const result=await channel.subscribe(async status=>{
   if(status==='SUBSCRIBED'){
     await channel.track(playerInfo());
     $('connection').textContent='Online • sala '+code;
   }
 });
 return true;
}
$('createRoom').onclick=async()=>{
 const code=Math.random().toString(36).slice(2,8).toUpperCase();
 $('activeCode').textContent=code;
 const ok=await connectRoom(code,true);
 if(ok||!onlineReady){players[sessionId]=playerInfo();renderPlayers();show('lobby');}
};
$('joinRoom').onclick=async()=>{
 const code=$('roomCode').value.trim().toUpperCase();
 if(code.length!==6){$('notice').textContent='Digite um código de 6 caracteres.';return;}
 $('activeCode').textContent=code;
 const ok=await connectRoom(code);
 if(ok){players[sessionId]=playerInfo();renderPlayers();show('lobby');}
};
$('copyCode').onclick=()=>navigator.clipboard?.writeText(roomCode||$('activeCode').textContent);
$('leaveRoom').onclick=async()=>{if(channel)await supabase.removeChannel(channel);channel=null;roomCode=null;players={};show('home');$('connection').textContent=onlineReady?'Online':'Modo demonstração';};
$('startGame').onclick=()=>{gameStarted=true;show('gamePanel');$('joystick').classList.remove('hidden');$('hint').classList.remove('hidden');};
$('backLobby').onclick=()=>{gameStarted=false;$('joystick').classList.add('hidden');$('hint').classList.add('hidden');show('lobby');};
$('playerColor').onchange=async()=>{const p=myCrew.position.clone();scene.remove(myCrew);myCrew=makeCrew($('playerColor').value);myCrew.position.copy(p);scene.add(myCrew);if(currentUser){const {error}=await supabase.from('profiles').update({display_name:$('playerName').value.trim()||'Tripulante',color:$('playerColor').value,updated_at:new Date().toISOString()}).eq('id',currentUser.id);if(error)$('notice').textContent='Não foi possível salvar: '+error.message;}};
$('playerName').onchange=async()=>{if(currentUser){const {error}=await supabase.from('profiles').update({display_name:$('playerName').value.trim().slice(0,14)||'Tripulante',updated_at:new Date().toISOString()}).eq('id',currentUser.id);if(error)$('notice').textContent='Não foi possível salvar o nome: '+error.message;}};

let moveX=0,moveZ=0,drag=false;
const joy=$('joystick'),stick=$('stick');
function joystick(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=36;if(len>max){dx=dx/len*max;dy=dy/len*max;}stick.style.transform=`translate(${dx}px,${dy}px)`;moveX=dx/max;moveZ=dy/max;}
joy.addEventListener('pointerdown',e=>{drag=true;joy.setPointerCapture(e.pointerId);joystick(e);});
joy.addEventListener('pointermove',e=>{if(drag)joystick(e);});
function stopJoy(){drag=false;moveX=moveZ=0;stick.style.transform='translate(0,0)';}
joy.addEventListener('pointerup',stopJoy);joy.addEventListener('pointercancel',stopJoy);
let lastBroadcast=0;
function animate(t){
 requestAnimationFrame(animate);
 if(gameStarted){
   const speed=.055*Number($('speed').value);
   myCrew.position.x=THREE.MathUtils.clamp(myCrew.position.x+moveX*speed,-18,18);
   myCrew.position.z=THREE.MathUtils.clamp(myCrew.position.z+moveZ*speed,-18,18);
   if(Math.abs(moveX)+Math.abs(moveZ)>.05)myCrew.rotation.y=Math.atan2(moveX,moveZ);
   camera.position.x=THREE.MathUtils.lerp(camera.position.x,myCrew.position.x,0.06);
   camera.position.z=THREE.MathUtils.lerp(camera.position.z,myCrew.position.z+11,0.06);
   camera.lookAt(myCrew.position.x,0,myCrew.position.z);
   if(channel&&t-lastBroadcast>120){lastBroadcast=t;const p=playerInfo();channel.send({type:'broadcast',event:'move',payload:p});}
 }
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
