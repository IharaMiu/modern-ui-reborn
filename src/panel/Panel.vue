<template>
  <div class="inline-drawer">
    <div class="inline-drawer-toggle inline-drawer-header">
      <b>
        <span>{{ SCRIPT_NAME }}</span>
        <button
          type="button"
          class="notes-link header-reset"
          aria-label="恢复默认设置"
          title="恢复默认设置"
          @click.stop="resetSettings"
        >
          <i class="fa-solid fa-rotate-left"></i>
        </button>
      </b>
      <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
    </div>

    <div class="inline-drawer-content">
      <div class="th-panel-dashboard">
        <!-- 核心总开关卡片 -->
        <section class="th-panel-hero" :class="{ 'is-active': store.settings.enabled }">
          <div class="th-panel-hero-main">
            <div class="th-panel-hero-icon" aria-hidden="true">
              <i class="fa-solid fa-wand-magic-sparkles"></i>
            </div>
            <div class="th-panel-hero-text">
              <div class="th-panel-hero-title-row">
                <label class="th-panel-hero-title" for="th_modern_enabled">启用现代化界面</label>
                <span class="th-panel-status-pill" :class="{ 'is-on': store.settings.enabled }">
                  {{ store.settings.enabled ? '已开启' : '已关闭' }}
                </span>
              </div>
              <p class="th-panel-desc">全面应用毛玻璃、常驻侧边栏与现代布局排版</p>
            </div>
          </div>
          <label class="th-panel-switch" for="th_modern_enabled">
            <input id="th_modern_enabled" v-model="store.settings.enabled" type="checkbox" />
            <span class="th-panel-switch-track" aria-hidden="true"></span>
          </label>
        </section>

        <!-- 分栏与排版 -->
        <section class="th-panel-section">
          <div class="th-panel-section-head">
            <i class="fa-solid fa-table-columns" aria-hidden="true"></i>
            <span>分栏与排版</span>
          </div>
          <div class="th-panel-card">
            <div class="th-panel-row">
              <div class="th-panel-row-info">
                <label class="th-panel-row-title" for="th_modern_two_column">宽屏两栏与滑出面板</label>
                <p class="th-panel-desc">屏幕 ≥900px 时将左侧抽屉转为常驻侧边栏</p>
              </div>
              <label class="th-panel-switch" for="th_modern_two_column">
                <input id="th_modern_two_column" v-model="store.settings.desktopTwoColumn" type="checkbox" />
                <span class="th-panel-switch-track" aria-hidden="true"></span>
              </label>
            </div>

            <div class="th-panel-row" :class="{ 'is-disabled': !store.settings.desktopTwoColumn }">
              <div class="th-panel-row-info">
                <label class="th-panel-row-title" for="th_modern_docked_drawer">固定三栏排版</label>
                <p class="th-panel-desc">空间足够时固定右侧设置抽屉；窄屏自动降级为滑出面板</p>
              </div>
              <label class="th-panel-switch" for="th_modern_docked_drawer">
                <input
                  id="th_modern_docked_drawer"
                  v-model="store.settings.desktopDockedDrawer"
                  type="checkbox"
                  :disabled="!store.settings.desktopTwoColumn"
                />
                <span class="th-panel-switch-track" aria-hidden="true"></span>
              </label>
            </div>

            <div class="th-panel-row th-panel-row-compact">
              <div class="th-panel-row-info">
                <span class="th-panel-row-title">左侧栏宽度</span>
              </div>
              <div class="th-panel-unit-input">
                <input
                  aria-label="左侧栏宽度"
                  :value="store.settings.leftSidebarWidth"
                  class="text_pole th-panel-num-input"
                  type="number"
                  min="320"
                  max="460"
                  step="4"
                  @change="commitNumericSetting($event, 'leftSidebarWidth', 320, 460)"
                  @blur="commitNumericSetting($event, 'leftSidebarWidth', 320, 460)"
                />
                <span class="th-panel-unit">px</span>
              </div>
            </div>

            <div class="th-panel-row th-panel-row-compact">
              <div class="th-panel-row-info">
                <span class="th-panel-row-title">滑出面板偏好宽度</span>
              </div>
              <div class="th-panel-unit-input">
                <input
                  aria-label="滑出面板偏好宽度"
                  :value="store.settings.overlayPanelWidth"
                  class="text_pole th-panel-num-input"
                  type="number"
                  min="720"
                  max="2000"
                  step="20"
                  @change="commitNumericSetting($event, 'overlayPanelWidth', 720, 2000)"
                  @blur="commitNumericSetting($event, 'overlayPanelWidth', 720, 2000)"
                />
                <span class="th-panel-unit">px</span>
              </div>
            </div>

            <div class="th-panel-row th-panel-row-compact">
              <div class="th-panel-row-info">
                <span class="th-panel-row-title">主聊天最小宽度</span>
                <p class="th-panel-desc">0 表示跟随酒馆宽度比例始终铺满可用空间</p>
              </div>
              <div class="th-panel-unit-input">
                <input
                  aria-label="主聊天最小宽度"
                  :value="store.settings.mainChatMaxWidth"
                  class="text_pole th-panel-num-input"
                  type="number"
                  min="0"
                  max="4000"
                  step="20"
                  @change="commitNumericSetting($event, 'mainChatMaxWidth', 0, 4000)"
                  @blur="commitNumericSetting($event, 'mainChatMaxWidth', 0, 4000)"
                />
                <span class="th-panel-unit">px</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 输入框设置 -->
        <section class="th-panel-section">
          <div class="th-panel-section-head">
            <i class="fa-solid fa-message" aria-hidden="true"></i>
            <span>输入框设置</span>
          </div>
          <div class="th-panel-card">
            <div class="th-panel-row">
              <div class="th-panel-row-info">
                <label class="th-panel-row-title" for="th_modern_floating_input">悬浮输入框</label>
                <p class="th-panel-desc">开启时输入框以毛玻璃胶囊形态悬浮于聊天区上方；关闭时固定置底铺满</p>
              </div>
              <label class="th-panel-switch" for="th_modern_floating_input">
                <input id="th_modern_floating_input" v-model="store.settings.floatingChatInput" type="checkbox" />
                <span class="th-panel-switch-track" aria-hidden="true"></span>
              </label>
            </div>

            <div class="th-panel-row">
              <div class="th-panel-row-info">
                <label class="th-panel-row-title" for="th_modern_single_line_input">单行输入框</label>
                <p class="th-panel-desc">紧凑单行排版，将发送与操作按钮置于输入框两侧；关闭时保持双行排版</p>
              </div>
              <label class="th-panel-switch" for="th_modern_single_line_input">
                <input id="th_modern_single_line_input" v-model="store.settings.singleLineChatInput" type="checkbox" />
                <span class="th-panel-switch-track" aria-hidden="true"></span>
              </label>
            </div>

            <div class="th-panel-slider-block" :class="{ 'is-disabled': !store.settings.floatingChatInput }">
              <div class="th-panel-slider-head">
                <div class="th-panel-row-info">
                  <span class="th-panel-row-title">底部留白边距</span>
                  <p class="th-panel-desc">调整悬浮输入框与窗口底边的间距</p>
                </div>
                <div class="th-panel-unit-input">
                  <input
                    aria-label="底部留白边距数值"
                    :value="store.settings.inputBottomGap"
                    class="text_pole th-panel-num-input th-panel-num-sm"
                    type="number"
                    :min="INPUT_BOTTOM_GAP_MIN"
                    :max="INPUT_BOTTOM_GAP_MAX"
                    step="1"
                    :disabled="!store.settings.floatingChatInput"
                    @change="commitNumericSetting($event, 'inputBottomGap', INPUT_BOTTOM_GAP_MIN, INPUT_BOTTOM_GAP_MAX)"
                    @blur="commitNumericSetting($event, 'inputBottomGap', INPUT_BOTTOM_GAP_MIN, INPUT_BOTTOM_GAP_MAX)"
                  />
                  <span class="th-panel-unit">px</span>
                </div>
              </div>
              <input
                aria-label="底部留白边距滑块"
                v-model.number="store.settings.inputBottomGap"
                type="range"
                class="th-panel-range"
                :min="INPUT_BOTTOM_GAP_MIN"
                :max="INPUT_BOTTOM_GAP_MAX"
                step="1"
                :disabled="!store.settings.floatingChatInput"
              />
            </div>

            <div class="th-panel-slider-block" :class="{ 'is-disabled': !store.settings.floatingChatInput }">
              <div class="th-panel-slider-head">
                <div class="th-panel-row-info">
                  <span class="th-panel-row-title">两侧留白边距</span>
                  <p class="th-panel-desc">调整悬浮输入框左右两侧的留白边距</p>
                </div>
                <div class="th-panel-unit-input">
                  <input
                    aria-label="两侧留白边距数值"
                    :value="store.settings.inputSideGap"
                    class="text_pole th-panel-num-input th-panel-num-sm"
                    type="number"
                    :min="INPUT_SIDE_GAP_MIN"
                    :max="INPUT_SIDE_GAP_MAX"
                    step="1"
                    :disabled="!store.settings.floatingChatInput"
                    @change="commitNumericSetting($event, 'inputSideGap', INPUT_SIDE_GAP_MIN, INPUT_SIDE_GAP_MAX)"
                    @blur="commitNumericSetting($event, 'inputSideGap', INPUT_SIDE_GAP_MIN, INPUT_SIDE_GAP_MAX)"
                  />
                  <span class="th-panel-unit">px</span>
                </div>
              </div>
              <input
                aria-label="两侧留白边距滑块"
                v-model.number="store.settings.inputSideGap"
                type="range"
                class="th-panel-range"
                :min="INPUT_SIDE_GAP_MIN"
                :max="INPUT_SIDE_GAP_MAX"
                step="1"
                :disabled="!store.settings.floatingChatInput"
              />
            </div>
          </div>
        </section>

        <!-- 增强子模块 -->
        <section class="th-panel-section">
          <div class="th-panel-section-head">
            <i class="fa-solid fa-cubes" aria-hidden="true"></i>
            <span>增强子模块</span>
          </div>
          <div class="th-panel-module-grid">
            <div class="th-panel-module-card" :class="{ 'is-enabled': store.settings.modernWorldInfoEditor }">
              <div class="th-panel-module-top">
                <span class="th-panel-module-icon" aria-hidden="true"><i class="fa-solid fa-book-atlas"></i></span>
                <label class="th-panel-switch" for="th_modern_wi_editor">
                  <input id="th_modern_wi_editor" v-model="store.settings.modernWorldInfoEditor" type="checkbox" />
                  <span class="th-panel-switch-track" aria-hidden="true"></span>
                </label>
              </div>
              <label class="th-panel-row-title" for="th_modern_wi_editor">现代世界书管理</label>
              <p class="th-panel-desc">优化世界书条目分栏列表与条目编辑网格</p>
            </div>

            <div
              class="th-panel-module-card"
              :class="{
                'is-enabled': store.settings.modernWorldSelect && store.settings.modernWorldInfoEditor,
                'is-disabled': !store.settings.modernWorldInfoEditor,
              }"
            >
              <div class="th-panel-module-top">
                <span class="th-panel-module-icon" aria-hidden="true"><i class="fa-solid fa-compass"></i></span>
                <label class="th-panel-switch" for="th_modern_wi_select">
                  <input
                    id="th_modern_wi_select"
                    v-model="store.settings.modernWorldSelect"
                    type="checkbox"
                    :disabled="!store.settings.modernWorldInfoEditor"
                  />
                  <span class="th-panel-switch-track" aria-hidden="true"></span>
                </label>
              </div>
              <label class="th-panel-row-title" for="th_modern_wi_select">现代世界书选择器</label>
              <p class="th-panel-desc">多端卡片式世界书选择面板与收藏置顶</p>
            </div>

            <div class="th-panel-module-card" :class="{ 'is-enabled': store.settings.modernCharacterManagement }">
              <div class="th-panel-module-top">
                <span class="th-panel-module-icon" aria-hidden="true"><i class="fa-solid fa-address-card"></i></span>
                <label class="th-panel-switch" for="th_modern_cm">
                  <input id="th_modern_cm" v-model="store.settings.modernCharacterManagement" type="checkbox" />
                  <span class="th-panel-switch-track" aria-hidden="true"></span>
                </label>
              </div>
              <label class="th-panel-row-title" for="th_modern_cm">现代角色管理界面</label>
              <p class="th-panel-desc">美化角色卡片列表、头部操作栏与角色编辑抽屉</p>
            </div>

            <div class="th-panel-module-card" :class="{ 'is-enabled': store.settings.modernPersonaManagement }">
              <div class="th-panel-module-top">
                <span class="th-panel-module-icon" aria-hidden="true"><i class="fa-solid fa-user-astronaut"></i></span>
                <label class="th-panel-switch" for="th_modern_persona">
                  <input id="th_modern_persona" v-model="store.settings.modernPersonaManagement" type="checkbox" />
                  <span class="th-panel-switch-track" aria-hidden="true"></span>
                </label>
              </div>
              <label class="th-panel-row-title" for="th_modern_persona">现代用户设定界面</label>
              <p class="th-panel-desc">优化人设卡片、选中状态、操作按钮与描述表单</p>
            </div>

            <div class="th-panel-module-card" :class="{ 'is-enabled': store.settings.modernPresetEditor }">
              <div class="th-panel-module-top">
                <span class="th-panel-module-icon" aria-hidden="true"><i class="fa-solid fa-sliders"></i></span>
                <label class="th-panel-switch" for="th_modern_preset_editor">
                  <input id="th_modern_preset_editor" v-model="store.settings.modernPresetEditor" type="checkbox" />
                  <span class="th-panel-switch-track" aria-hidden="true"></span>
                </label>
              </div>
              <label class="th-panel-row-title" for="th_modern_preset_editor">现代化预设编辑器</label>
              <p class="th-panel-desc">优化提示词列表、多选拖拽、分组折叠与单选互斥（默认关闭）</p>
            </div>

            <div class="th-panel-module-card" :class="{ 'is-enabled': store.settings.modernExtensionSettings }">
              <div class="th-panel-module-top">
                <span class="th-panel-module-icon" aria-hidden="true"><i class="fa-solid fa-puzzle-piece"></i></span>
                <label class="th-panel-switch" for="th_modern_ext_settings">
                  <input id="th_modern_ext_settings" v-model="store.settings.modernExtensionSettings" type="checkbox" />
                  <span class="th-panel-switch-track" aria-hidden="true"></span>
                </label>
              </div>
              <label class="th-panel-row-title" for="th_modern_ext_settings">现代扩展设置抽屉</label>
              <p class="th-panel-desc">将扩展设置重排为侧边栏导航与卡片分栏，兼容菜单精简器</p>
            </div>
          </div>
        </section>

        <!-- 视觉与性能 -->
        <section class="th-panel-section">
          <div class="th-panel-section-head">
            <i class="fa-solid fa-gauge-high" aria-hidden="true"></i>
            <span>视觉与性能</span>
          </div>
          <div class="th-panel-card">
            <div class="th-panel-row">
              <div class="th-panel-row-info">
                <label class="th-panel-row-title" for="th_modern_reduce_motion">减弱动态效果</label>
                <p class="th-panel-desc">最小化过渡与缩放动画，降低能耗并提升响应</p>
              </div>
              <label class="th-panel-switch" for="th_modern_reduce_motion">
                <input id="th_modern_reduce_motion" v-model="store.settings.reduceMotion" type="checkbox" />
                <span class="th-panel-switch-track" aria-hidden="true"></span>
              </label>
            </div>

            <div class="th-panel-row">
              <div class="th-panel-row-info">
                <label class="th-panel-row-title" for="th_modern_reduce_effects">精简高级特效</label>
                <p class="th-panel-desc">关闭深度阴影与高强度发光滤镜</p>
              </div>
              <label class="th-panel-switch" for="th_modern_reduce_effects">
                <input id="th_modern_reduce_effects" v-model="store.settings.reduceAdvancedEffects" type="checkbox" />
                <span class="th-panel-switch-track" aria-hidden="true"></span>
              </label>
            </div>
          </div>
        </section>

        <!-- 底部重置操作栏 -->
        <footer class="th-panel-footer">
          <button
            type="button"
            class="menu_button menu_button_icon reset-button"
            title="重置现代化界面设置"
            @click="resetSettings"
          >
            <i class="fa-solid fa-rotate-left"></i>
            <span>恢复默认设置</span>
          </button>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  INPUT_BOTTOM_GAP_MAX,
  INPUT_BOTTOM_GAP_MIN,
  INPUT_SIDE_GAP_MAX,
  INPUT_SIDE_GAP_MIN,
  SCRIPT_NAME,
  useModernLayoutStore,
} from '../store';
import { confirmReset } from './confirm-reset';

const store = useModernLayoutStore();

type NumericSettingKey =
  | 'leftSidebarWidth'
  | 'overlayPanelWidth'
  | 'mainChatMaxWidth'
  | 'inputBottomGap'
  | 'inputSideGap';

function commitNumericSetting(event: Event, key: NumericSettingKey, min: number, max = Number.POSITIVE_INFINITY) {
  const input = event.currentTarget as HTMLInputElement;
  const previousValue = store.settings[key];
  const inputValue = input.valueAsNumber;

  if (!Number.isFinite(inputValue)) {
    input.value = String(previousValue);
    return;
  }

  const nextValue = Math.min(max, Math.max(min, inputValue));
  store.settings[key] = nextValue;
  input.value = String(nextValue);
}

async function resetSettings() {
  if (!(await confirmReset(window))) return;
  store.resetSettings();
  if (typeof (window as any).toastr !== 'undefined') {
    (window as any).toastr.info('已恢复现代化界面默认设置。', SCRIPT_NAME);
  }
}
</script>

<style scoped>
.th-panel-dashboard {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 2px 0;
}

.is-disabled {
  opacity: 0.48;
  pointer-events: none;
}

.header-reset {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  margin-left: 6px;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  opacity: 0.78;
  transition: background-color 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
}

.header-reset:hover {
  opacity: 1;
  background: color-mix(in srgb, var(--SmartThemeQuoteColor, #4a9eff) 16%, transparent);
  border-color: color-mix(in srgb, var(--SmartThemeQuoteColor, #4a9eff) 36%, transparent);
}

.header-reset:focus-visible {
  outline: 2px solid var(--SmartThemeQuoteColor, currentColor);
  outline-offset: 2px;
}

/* 顶部核心总开关卡片 */
.th-panel-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid var(--th-modern-border-subtle, var(--SmartThemeBorderColor));
  border-radius: var(--th-modern-radius-md, 14px);
  background: var(--th-modern-surface-elevated, var(--SmartThemeBlurTintColor));
  box-shadow: var(--th-modern-card-rim, none);
  transition: border-color 0.18s ease, background-color 0.18s ease;
}

.th-panel-hero.is-active {
  border-color: var(--th-modern-border-accent, var(--SmartThemeQuoteColor));
  background: color-mix(
    in srgb,
    var(--SmartThemeQuoteColor, #4a9eff) 10%,
    var(--th-modern-surface-elevated, var(--SmartThemeBlurTintColor))
  );
}

.th-panel-hero-main {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1 1 auto;
}

.th-panel-hero-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--SmartThemeQuoteColor, #4a9eff) 18%, transparent);
  color: var(--SmartThemeQuoteColor, #4a9eff);
  font-size: 1.08em;
}

.th-panel-hero-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.th-panel-hero-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.th-panel-hero-title {
  margin: 0;
  color: var(--SmartThemeEmColor, var(--SmartThemeBodyColor));
  font-size: 1.02em;
  font-weight: 700;
  cursor: pointer;
}

.th-panel-status-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--SmartThemeBodyColor, #888) 12%, transparent);
  color: color-mix(in srgb, var(--SmartThemeBodyColor, #ccc) 76%, transparent);
  font-size: 0.76em;
  font-weight: 600;
  line-height: 1.3;
}

.th-panel-status-pill.is-on {
  background: color-mix(in srgb, var(--th-modern-success, #22c55e) 18%, transparent);
  color: var(--th-modern-success, #22c55e);
}

/* 分区标题与卡片组 */
.th-panel-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.th-panel-section-head {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 4px;
  color: color-mix(in srgb, var(--SmartThemeBodyColor, #ccc) 82%, transparent);
  font-size: 0.86em;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.th-panel-section-head i {
  color: var(--SmartThemeQuoteColor, #4a9eff);
  font-size: 0.95em;
}

.th-panel-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--th-modern-border-subtle, var(--SmartThemeBorderColor));
  border-radius: var(--th-modern-radius-md, 14px);
  background: var(--th-modern-surface-card, var(--SmartThemeBlurTintColor));
  box-shadow: var(--th-modern-card-rim, none);
  overflow: hidden;
}

.th-panel-row,
.th-panel-slider-block {
  padding: 12px 14px;
}

.th-panel-row + .th-panel-row,
.th-panel-row + .th-panel-slider-block,
.th-panel-slider-block + .th-panel-slider-block {
  border-top: 1px solid var(--th-modern-border-subtle, var(--SmartThemeBorderColor));
}

.th-panel-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.th-panel-row-compact {
  padding-block: 10px;
}

.th-panel-row-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1 1 auto;
}

.th-panel-row-title {
  margin: 0;
  color: var(--SmartThemeBodyColor);
  font-size: 0.94em;
  font-weight: 600;
  line-height: 1.3;
  cursor: pointer;
}

.th-panel-desc {
  margin: 0;
  color: color-mix(in srgb, var(--SmartThemeBodyColor, #ccc) 66%, transparent);
  font-size: 0.8em;
  line-height: 1.45;
}

/* 胶囊开关 */
.th-panel-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  width: 42px;
  height: 24px;
  margin: 0 !important;
  cursor: pointer;
}

.th-panel-switch input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  margin: 0;
  pointer-events: none;
}

.th-panel-switch-track {
  position: relative;
  display: inline-block;
  width: 42px;
  height: 24px;
  border-radius: 999px;
  border: 1px solid var(--th-modern-border-strong, var(--SmartThemeBorderColor));
  background: color-mix(in srgb, var(--SmartThemeBodyColor, #888) 14%, transparent);
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.th-panel-switch-track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--SmartThemeBodyColor, #fff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.18s ease;
}

.th-panel-switch input:checked + .th-panel-switch-track {
  border-color: var(--SmartThemeQuoteColor, #4a9eff);
  background: var(--SmartThemeQuoteColor, #4a9eff);
}

.th-panel-switch input:checked + .th-panel-switch-track::after {
  transform: translateX(18px);
  background: #ffffff;
}

.th-panel-switch input:focus-visible + .th-panel-switch-track {
  outline: 2px solid var(--SmartThemeQuoteColor, #4a9eff);
  outline-offset: 2px;
}

/* 数值 + 单位胶囊 */
.th-panel-unit-input {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  border: 1px solid var(--th-modern-border-subtle, var(--SmartThemeBorderColor));
  border-radius: 8px;
  background: var(--th-modern-surface-control, var(--SmartThemeBlurTintColor));
  overflow: hidden;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.th-panel-unit-input:focus-within {
  border-color: var(--th-modern-border-accent, var(--SmartThemeQuoteColor));
  box-shadow: var(--th-modern-focus-ring, none);
}

.th-panel-num-input {
  width: 72px !important;
  min-width: 72px !important;
  min-height: 30px !important;
  margin: 0 !important;
  padding: 4px 8px !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.th-panel-num-sm {
  width: 56px !important;
  min-width: 56px !important;
  text-align: center;
}

.th-panel-unit {
  padding: 0 9px 0 4px;
  color: color-mix(in srgb, var(--SmartThemeBodyColor, #ccc) 60%, transparent);
  font-size: 0.8em;
  font-weight: 600;
  user-select: none;
}

/* 滑块行 */
.th-panel-slider-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.th-panel-slider-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.th-panel-range {
  width: 100%;
  margin: 0 !important;
  accent-color: var(--SmartThemeQuoteColor, #4a9eff);
  cursor: pointer;
}

/* 增强子模块双列响应式卡片网格 */
.th-panel-module-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
}

.th-panel-module-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px;
  border: 1px solid var(--th-modern-border-subtle, var(--SmartThemeBorderColor));
  border-radius: var(--th-modern-radius-md, 14px);
  background: var(--th-modern-surface-card, var(--SmartThemeBlurTintColor));
  box-shadow: var(--th-modern-card-rim, none);
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.th-panel-module-card.is-enabled {
  border-color: color-mix(in srgb, var(--SmartThemeQuoteColor, #4a9eff) 34%, var(--th-modern-border-subtle, var(--SmartThemeBorderColor)));
  background: color-mix(
    in srgb,
    var(--SmartThemeQuoteColor, #4a9eff) 6%,
    var(--th-modern-surface-card, var(--SmartThemeBlurTintColor))
  );
}

.th-panel-module-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 2px;
}

.th-panel-module-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--SmartThemeQuoteColor, #4a9eff) 14%, transparent);
  color: var(--SmartThemeQuoteColor, #4a9eff);
  font-size: 0.92em;
}

/* 底部重置栏 */
.th-panel-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-top: 2px;
}

.reset-button {
  width: auto !important;
  white-space: nowrap !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  padding: 7px 14px !important;
  border-radius: var(--th-modern-radius-xs, 8px) !important;
  cursor: pointer !important;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease !important;
}

.reset-button:hover {
  border-color: color-mix(in srgb, var(--th-modern-danger, #ef4444) 50%, transparent) !important;
  background: var(--th-modern-danger-soft, rgba(239, 68, 68, 0.14)) !important;
  color: var(--th-modern-danger, #ef4444) !important;
}
</style>
