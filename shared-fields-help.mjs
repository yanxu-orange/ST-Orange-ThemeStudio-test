export const sharedFieldsHelpButton = placement=>`<button class="shared-fields-info" type="button"
  data-shared-fields-info="${placement}" aria-label="说明：输入框与下拉框" aria-haspopup="dialog"
  aria-controls="shared-fields-help"${placement === 'property' ? ' hidden' : ''}>ⓘ</button>`;

export const sharedFieldsHelpMarkup = `<dialog id="shared-fields-help" class="discard-dialog shared-fields-help" aria-labelledby="shared-fields-help-title">
  <form method="dialog">
    <h2 id="shared-fields-help-title">输入框与下拉框</h2>
    <p>沿用共用外观的酒馆页面会使用这里的样式。页面选择「独立设置」时，使用本页的样式。</p>
    <figure>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 372 144" role="img" aria-label="用户设置页示意。紫色标出搜索设置输入框和头像样式下拉框。">
        <rect x=".5" y=".5" width="371" height="143" rx="8" fill="#faf8fb" stroke="#ddd5e5"/>
        <rect x="11" y="11" width="350" height="122" rx="6" fill="#f5f1f8" stroke="#d6ccde"/>
        <g fill="#51465e" font-family="system-ui, Microsoft YaHei, sans-serif">
          <text x="22" y="32" font-size="14" font-weight="700">用户设置</text>
          <rect x="22" y="43" width="47" height="24" rx="4" fill="#fff" stroke="#d6ccde"/>
          <text x="33" y="59" font-size="11">账户</text>
          <rect x="76" y="43" width="273" height="24" rx="4" fill="#eaddf4" stroke="#9e7ab7"/>
          <text x="86" y="59" font-size="11">搜索设置</text>
          <rect x="22" y="74" width="327" height="21" rx="4" fill="#faf8fb" stroke="#d6ccde"/>
          <text x="30" y="88" font-size="11" font-weight="650">UI 主题</text>
          <text x="22" y="119" font-size="12">头像样式</text>
          <rect x="82" y="102" width="267" height="24" rx="4" fill="#eaddf4" stroke="#9e7ab7"/>
          <text x="91" y="118" font-size="11">圆形</text>
          <path d="m331 112 4 4 4-4" fill="none" stroke="#73558b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>
    </figure>
    <p>切到「体验」点进输入框，就能看到选中时的边框颜色。</p>
    <p>发消息用的输入框在「聊天 → 消息输入区 → 输入框 → 样式与高度」设置。</p>
    <div class="bar-actions"><button autofocus>关闭</button></div>
  </form>
</dialog>`;

export const sharedFieldsHelpStyles = `
.directory-fields-row{display:flex;align-items:center;gap:4px}
.directory-fields-row:has(>[data-object][hidden]){display:none}
.directory-fields-row>[data-object]{flex:1;min-width:0}
.tree .shared-fields-info,.property-title .shared-fields-info{flex:none;width:auto;min-width:28px;padding:4px;color:#625889;font-size:16px;line-height:1}
.property-title .shared-fields-info{border-color:transparent;background:transparent}
.shared-fields-help{width:min(448px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto}
.shared-fields-help figure{margin:10px 0}
.shared-fields-help svg{display:block;width:100%;height:auto}
.shared-fields-effect{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.shared-fields-effect p{margin:0}
`;
