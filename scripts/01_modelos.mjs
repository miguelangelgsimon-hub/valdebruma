// Convierte los GLB de KayKit (CC0) en geometria compacta: recursos/modelos.json
// Uso: node scripts/01_modelos.mjs <carpeta Assets de KayKit>
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
import * as T from 'three';
const raiz=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), org=process.argv[2];
if(!org) throw new Error('Falta la carpeta Assets de KayKit');
const LISTA=(process.argv[3]||fs.readFileSync(path.join(raiz,'recursos/lista_modelos.txt'),'utf8')).split(/[\s,]+/).filter(Boolean);
const TIPO={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}, N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
const sal={};
for(const nom of LISTA){
  const b=fs.readFileSync(path.join(org,'gltf',nom+'.gltf.glb'));
  if(b.readUInt32LE(0)!==0x46546C67) throw new Error('No es GLB: '+nom);
  const lj=b.readUInt32LE(12), j=JSON.parse(b.subarray(20,20+lj)), bin=b.subarray(28+lj);
  const lee=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],C=TIPO[a.componentType],n=N[a.type],tam=C.BYTES_PER_ELEMENT;
    const o=(v.byteOffset||0)+(a.byteOffset||0),paso=v.byteStride||n*tam,r=[];
    for(let k=0;k<a.count;k++)for(let c=0;c<n;c++){const m=Buffer.from(bin.subarray(o+k*paso+c*tam,o+k*paso+c*tam+tam));let x=new C(m.buffer.slice(m.byteOffset,m.byteOffset+tam))[0];
      if(a.normalized)x/=C===Uint8Array?255:C===Uint16Array?65535:C===Int8Array?127:32767;r.push(x)}
    return r};
  const P=[],Q=[],U=[],I=[];
  const anda=(i,m)=>{const n=j.nodes[i],l=new T.Matrix4();
    if(n.matrix)l.fromArray(n.matrix);else l.compose(new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1])));
    l.premultiply(m);const nm=new T.Matrix3().getNormalMatrix(l),v=new T.Vector3();
    if(n.mesh!=null)for(const p of j.meshes[n.mesh].primitives){const base=P.length/3,a=lee(p.attributes.POSITION),q=lee(p.attributes.NORMAL),u=lee(p.attributes.TEXCOORD_0);
      for(let k=0;k<a.length;k+=3){v.set(a[k],a[k+1],a[k+2]).applyMatrix4(l);P.push(v.x,v.y,v.z);v.set(q[k],q[k+1],q[k+2]).applyMatrix3(nm).normalize();Q.push(v.x,v.y,v.z)}
      U.push(...u);for(const x of lee(p.indices))I.push(base+x)}
    (n.children||[]).forEach(c=>anda(c,l))};
  j.scenes[j.scene||0].nodes.forEach(i=>anda(i,new T.Matrix4()));
  if(P.length/3>65535) throw new Error('Demasiados vertices: '+nom);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeBoundingBox();const c=g.boundingBox;
  console.log(nom.padEnd(34),String(I.length/3).padStart(5),'tri ',c.min.toArray().map(x=>x.toFixed(2)).join(','),' a ',c.max.toArray().map(x=>x.toFixed(2)).join(','));
  const b64=a=>Buffer.from(a.buffer).toString('base64');
  sal[nom]={p:b64(new Float32Array(P)),n:b64(new Int8Array(Q.map(x=>Math.round(x*127)))),u:b64(new Float32Array(U)),i:b64(new Uint16Array(I))};
}
if(!process.argv[3]){fs.writeFileSync(path.join(raiz,'recursos/modelos.json'),JSON.stringify(sal));
 fs.copyFileSync(path.join(org,'texture/dungeon_texture.png'),path.join(raiz,'recursos/dungeon_texture.png'))}
