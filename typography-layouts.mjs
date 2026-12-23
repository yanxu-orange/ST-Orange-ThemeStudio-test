import {normalizeSharedText} from './shared-text.mjs';
import {normalizeSharedTitles} from './shared-titles.mjs';
import {normalizeComposer} from './work-model.mjs';

export const typographyFonts={sans:'source-han-sans-cn',serif:'source-han-serif-cn'};
export const typographyPlans=[
  {id:'small',label:'小',page:14,heading:16,input:14,body:15,name:16,time:12,thought:14,lineHeight:1.65},
  {id:'standard',label:'标准',page:16,heading:18,input:16,body:17,name:19,time:13,thought:15,lineHeight:1.75},
  {id:'large',label:'大',page:18,heading:20,input:18,body:20,name:21,time:14,thought:17,lineHeight:1.75}
];

export function typographyChanges(get,{page,heading,input,face}){
  const font=typographyFonts[face];
  const text=get('sharedText'),titles=get('sharedTitles'),composer=get('composer');
  // The page-only size picker leaves the author's typefaces untouched.
  return {
    sharedText:normalizeSharedText({...text,...font&&{fontSource:'library',font},size:page}),
    sharedTitles:normalizeSharedTitles({...titles,...font&&{font},size:heading,weight:titles?.weight??500}),
    composer:normalizeComposer({...composer,...font&&{font},size:input,weight:composer?.weight??400})
  };
}
