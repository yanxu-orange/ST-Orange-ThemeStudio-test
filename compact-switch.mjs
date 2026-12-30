export const compactSwitch=selector=>`
      ${selector}::after{content:"";display:inline-block;vertical-align:middle;margin-left:5px;width:28px;height:16px;border-radius:12px;background:radial-gradient(circle at 8px 8px,#fff 5px,transparent 6px) #656979}
      ${selector}[aria-checked=true]::after{background:radial-gradient(circle at 20px 8px,#fff 5px,transparent 6px) #4078e6}
`;
