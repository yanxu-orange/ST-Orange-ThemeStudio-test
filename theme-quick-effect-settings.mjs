import {AVATAR_FX,AVATAR_FX_RANGES,particleFx} from './avatar-fx.mjs';
import {REFLECTION_RANGES} from './avatar-reflection.mjs';
import {GLASS_LIMITS} from './glass-material.mjs';
import {quickEffectKey} from './theme-quick-settings.mjs';

const number=(label,range,step=1,suffix='')=>({type:'number',label,range,step,suffix});
const color={type:'color',label:'颜色'};
const motion={type:'boolean',label:'动态播放'};
const defaults=Object.freeze({motion:true,color:'#ffffff',size:100,strength:100,density:6,speed:100});
export function quickParameterFields(effect) {
  if(effect.id==='avatar-fx'){
    const specs={motion,color,
      size:number('大小',AVATAR_FX_RANGES.size,5,'%'),
      strength:number('强度',AVATAR_FX_RANGES.strength,5,'%')};
    if(particleFx(effect.settings)){
      specs.density=number('粒子数量',AVATAR_FX_RANGES.density,1,' 个');
      // The speed control belongs to snow and floating particles only.
      specs.speed=number('速度',AVATAR_FX_RANGES.speed,5,'%');
    }
    return specs;
  }
  if(effect.id==='avatar-reflection')return {
    height:number('倒影高度',REFLECTION_RANGES.height,1,'%'),
    gap:number('头像与倒影间距',REFLECTION_RANGES.gap,1,' px'),
    strength:number('倒影强度',REFLECTION_RANGES.strength,1,'%'),
  };
  if(effect.id==='liquid-glass')return {
    color,
    opacity:number('底色不透明度',[0,GLASS_LIMITS.opacity],1,'%'),
    blur:number('模糊',[0,GLASS_LIMITS.blur],1,' px'),
    refraction:number('折射',[0,GLASS_LIMITS.refraction]),
    highlight:number('边缘亮度',[0,GLASS_LIMITS.highlight],1,'%'),
  };
  return {};
}
export function validQuickParameter(effect,field,value) {
  const fields=quickParameterFields(effect);
  if(!Object.hasOwn(fields,field))return false;
  const rule=fields[field];
  if(rule.type==='boolean')return typeof value==='boolean';
  if(rule.type==='color')return typeof value==='string'&&/^#[0-9a-f]{6}$/iu.test(value);
  return Number.isFinite(value)&&value>=rule.range[0]&&value<=rule.range[1]&&(field!=='density'||Number.isInteger(value));
}
export function openAvatarEffectRoles(effects) {
  const occupied = new Set(effects.filter(e=>e.id==='avatar-fx').map(e=>e.target));
  return ['ai','user'].filter(role=>!occupied.has('avatar:common')&&!occupied.has('avatar:'+role));
}
export function makeLocalAvatarEffect(role,kind) {
  if(!['ai','user'].includes(role)||!Object.hasOwn(AVATAR_FX,kind))return null;
  return {id:'avatar-fx',target:'avatar:'+role,enabled:true,standalone:'none',settings:{...defaults,kind},local:true};
}
export function mergeQuickEffects(authored,state) {
  const allowed=openAvatarEffectRoles(authored);
  const local=allowed.map(role=>makeLocalAvatarEffect(role,state.added?.[role])).filter(Boolean);
  return [...authored,...local].map(effect=>{
    const delta=state.params?.[quickEffectKey(effect)];
    if(!delta||typeof delta!=='object')return effect;
    const change=Object.fromEntries(Object.entries(delta).filter(([key,value])=>validQuickParameter(effect,key,value)));
    return {...effect,settings:{...effect.settings,...change}};
  });
}
