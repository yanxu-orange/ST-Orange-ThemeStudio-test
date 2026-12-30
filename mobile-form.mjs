// Groups own their columns. Conditional wrappers contribute their visible fields
// to the same grid. The controls themselves always determine the row height.
export const mobileFormStyles=`
.workbench .inspector :is(legend,.property-title,[data-paper-fields]) button.group-reset:not([hidden]){
  display:inline-grid;place-items:center;vertical-align:middle;min-width:0;min-height:0;
  width:28px;height:28px;margin:-4px 0 -4px 6px;padding:0;
  color:var(--tone,#536ca4);border:none;background:transparent;font:500 18px/1 system-ui;
}
.workbench[data-workbench-mobile] .inspector :is(legend,.property-title,[data-paper-fields]) button.group-reset:not([hidden]){width:34px;height:34px;margin-block:-6px}
.workbench .inspector :is(legend,.property-title,[data-paper-fields]) button.group-reset:is(:focus-visible,:active){background:var(--soft,#edf1ff)}
.workbench[data-workbench-mobile] .inspector [data-mobile-form] {
  & fieldset:not([hidden]){
    display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;
    gap:10px 14px;
  }
  & [data-effect-row]{display:contents}
  & [data-effect-row]:has([data-effect-options]:not([hidden])){
    grid-column:1/-1;display:grid;grid-template-columns:1.35fr 1fr 36px;gap:12px;
    & .field:not([hidden]):is(label,div){display:grid;grid-template-columns:minmax(0,1fr);gap:4px;align-self:end;margin:0}
  }
  & [data-form-slot]:not([hidden]){display:contents}
  & :is([data-wide],p,small,[data-avatar-scale-toggle],[data-avatar-scale-options]){grid-column:1/-1}
  & p{margin:0;line-height:1.55}
  & .field:not([hidden]){
    min-width:0;padding:0;gap:4px;grid-template-columns:minmax(0,1fr);
    font-size:13px;line-height:18px;align-items:center;
  }
  & .field select{width:100%;padding-inline:6px}
  & .field :is(select,input,button):focus-visible{outline:2px solid var(--tone);outline-offset:1px}
  & .field[data-wide]:not([hidden]){grid-template-columns:auto minmax(0,1fr);gap:10px}
  & [data-measure] .measure-name{
    display:flex;flex-wrap:wrap;gap:0 4px;align-items:center;min-width:0;
  }

  & [data-measure] .composer-value{min-width:0}
  & [data-avatar-scale-options] .field{margin-block:8px}
  & [data-avatar-custom-mask] {overflow-wrap:anywhere}
  & [data-avatar-custom-mask] div{display:flex;gap:6px}
  & [data-avatar-framing-role-row]:not([hidden]){grid-template-columns:auto 1fr;margin-bottom:8px}
  & fieldset:has([data-avatar-role-row]:not([hidden])) .field:has([data-avatar-value=display]),
  & fieldset:has([data-avatar-area-separate]:not([hidden])) .field:has([data-avatar-value=mode]){grid-column:1/-1;grid-template-columns:auto 1fr;gap:10px}
}
.workbench[data-workbench-mobile] .inspector[data-quick] [data-mobile-form] {
  & [data-measure].field {
    grid-template-columns:minmax(0,1fr);gap:4px;min-height:38px;
  }
  & .composer-value{display:flex;gap:4px}
  & .composer-value > :is(input,span){display:none}
  & .composer-value button.mobile-number-nudge{
    display:grid;place-items:center;margin:0;padding:0;width:32px;height:32px;min-height:32px;
    border:1px solid var(--rule);border-radius:7px;background:var(--mobile-paper,white);color:var(--ink);font-size:16px;
  }
  & .composer-value button:active{background:var(--soft);border-color:var(--tone)}
  & fieldset:not(:has([data-avatar-value=mode])) .field:has(>select):not([data-effect-row] .field){
    grid-template-columns:auto minmax(0,1fr);gap:5px;
  }
  & .field:has([data-avatar-value=fxKind],[data-avatar-value=frame],[data-avatar-value=reflectionEnabled]){grid-column:1/-1;max-width:240px}
  & [data-effect-row]:has([data-effect-options]:not([hidden])) .field:has([data-avatar-value=fxKind]),
  & fieldset:has([data-avatar-reflection-controls]:not([hidden])) .field:has([data-avatar-value=reflectionEnabled]),
  & fieldset:has([data-avatar-frame-color]:not([hidden])) .field:has([data-avatar-value=frame]){grid-column:auto}
  &[data-avatar-area] [data-measure].field{
    grid-template-columns:minmax(0,1fr);gap:4px;
    & .composer-value button.mobile-number-nudge{flex:1;height:36px}
  }
  @media(min-width:360px){
    & fieldset[data-columns="3"]{grid-template-columns:repeat(3,minmax(0,1fr));column-gap:8px}
    & [data-columns="3"] [data-measure].field{grid-template-columns:1fr;justify-items:center;gap:6px}
    & [data-columns="3"] .measure-name{justify-content:center;font-size:12px;min-height:22px;gap:1px}
    & [data-columns="3"] .composer-value button{width:36px;height:36px}
  }
}
.workbench[data-workbench-mobile] .inspector:not([data-quick]) [data-mobile-form] {
  & .field{align-self:end}
  & [data-measure] .measure-name{min-height:22px;justify-content:space-between}
}
`;
