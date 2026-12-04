/**
 * Browser half of the wide-screen plugin.
 *
 * - Three `Settings → General` rows override the content, code, and terminal
 *   font-size CSS variables through the public theme service, so values above
 *   the built-in limits (22 / 16 / 20 px) are usable.
 * - The conversation content-width drag handles are made permanently visible
 *   so the existing resize affordance can be discovered.
 * - The composer card gets a top-edge drag grip that raises its text viewport
 *   past the built-in 14-line cap. Double-clicking the grip restores auto-grow.
 */
window.__ModuleLoader__.load({
  id: '@local/wide-screen',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useRef } = React

    const NS = 'wide-screen'
    const SOURCE = 'wide-screen:font-sizes'
    const STORAGE_KEY = 'dsh.wide-screen.font-sizes.v1'
    const STYLE_ID = 'dsh-wide-screen-styles'
    const COMPOSER_STORAGE_KEY = 'dsh.wide-screen.composer-height.v1'
    const COMPOSER_VAR = '--ws-composer-height'
    const COMPOSER_MIN = 48
    const COMPOSER_MAX_RATIO = 0.7
    const COMPOSER_MAX_PX = 1200
    const COMPOSER_EDGE = 10

    const ROLES = {
      text: {
        token: '--dsh-content-font-size',
        min: 10,
        max: 200,
        fallback: 14,
        presets: [14, 18, 22, 28, 32, 40, 48, 64],
      },
      code: {
        token: '--dsh-code-font-size',
        min: 8,
        max: 96,
        fallback: 11,
        presets: [11, 12, 14, 16, 20, 24, 28, 32],
      },
      terminal: {
        token: '--dsh-terminal-font-size',
        min: 8,
        max: 96,
        fallback: 13,
        presets: [13, 14, 16, 20, 24, 28, 32],
      },
    }
    const ROLE_ORDER = ['text', 'code', 'terminal']

    const zh = {
      'font.text.title': '正文与界面字号',
      'font.text.description': '覆盖会话正文、输入框、工具卡片等内容的字号；选择“跟随内置”时不覆盖主题设置。',
      'font.code.title': '代码字号',
      'font.code.description': '覆盖代码块和行内代码的字号，行高会随字号自动调整。',
      'font.terminal.title': '终端字号',
      'font.terminal.description': '覆盖终端内容的字号。',
      'font.inherit': '跟随内置',
      'font.custom': '自定义…',
      'font.customValue': '自定义字号（px）',
      'font.unit': 'px',
    }
    const en = {
      'font.text.title': 'Text and UI font size',
      'font.text.description': 'Overrides chat text, the composer, and tool cards. Choose “Follow built-in” to keep the theme setting.',
      'font.code.title': 'Code font size',
      'font.code.description': 'Overrides code blocks and inline code; line height follows automatically.',
      'font.terminal.title': 'Terminal font size',
      'font.terminal.description': 'Overrides text inside the terminal.',
      'font.inherit': 'Follow built-in',
      'font.custom': 'Custom…',
      'font.customValue': 'Custom size (px)',
      'font.unit': 'px',
    }

    const STYLES = `
      .dsws-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 16px 0;
        border-bottom: 0.5px solid var(--dsw-alias-border-l2);
      }
      .dsws-row-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding-inline-end: 48px;
      }
      .dsws-title {
        font-size: 14px;
        font-weight: 400;
        line-height: 22px;
        color: var(--dsw-alias-label-primary);
        cursor: default;
      }
      .dsws-desc {
        font-size: 12px;
        font-weight: 400;
        line-height: 18px;
        color: var(--dsw-alias-label-tertiary);
      }
      .dsws-control {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: none;
      }
      .dsws-select,
      .dsws-input {
        height: 36px;
        border: none;
        border-radius: var(--dsw-radius-md);
        background: var(--dsw-alias-bg-module-platform);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 14px;
        line-height: 22px;
        padding: 0 10px;
      }
      .dsws-select-wrap {
        position: relative;
        display: inline-flex;
        max-width: 180px;
      }
      .dsws-select-wrap::after {
        content: '';
        position: absolute;
        inset-inline-end: 12px;
        top: 50%;
        width: 7px;
        height: 7px;
        border-inline-end: 1.5px solid var(--dsw-alias-label-tertiary);
        border-block-end: 1.5px solid var(--dsw-alias-label-tertiary);
        transform: translateY(-70%) rotate(45deg);
        pointer-events: none;
      }
      .dsws-select {
        max-width: 180px;
        width: 100%;
        padding-inline: 10px 30px;
        cursor: pointer;
        appearance: none;
        -webkit-appearance: none;
        -moz-appearance: none;
      }
      .dsws-input {
        width: 72px;
        -moz-appearance: textfield;
      }
      .dsws-input::-webkit-outer-spin-button,
      .dsws-input::-webkit-inner-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
      .dsws-unit {
        font-size: 14px;
        line-height: 22px;
        color: var(--dsw-alias-label-secondary);
      }
      @media (max-width: 767px) {
        .dsws-row {
          align-items: flex-start;
          flex-direction: column;
        }
        .dsws-row-text {
          padding-inline-end: 0;
        }
        .dsws-control {
          align-self: flex-end;
        }
      }

      /* Keep the existing content-width drag affordance visible. */
      [data-width-handle]::after {
        opacity: 0.35 !important;
      }
      [data-width-handle]:hover::after,
      [data-width-handle]:active::after {
        opacity: 1 !important;
      }
      @media (hover: none) {
        [data-width-handle]::after {
          opacity: 0.5 !important;
        }
      }

      /* Composer height. The built-in cap stays the default; dragging the top
         strip fixes the text viewport at the chosen height. */
      [data-conversation-content][data-content-phase="active"] [data-composer-card] [data-input-scroll] {
        min-height: var(--ws-composer-height, 0px);
        max-height: var(--ws-composer-height, var(--dsh-composer-text-max-height, 336px));
      }
      [data-conversation-content][data-content-phase="active"] [data-composer-card]:has([data-composer-input])::before {
        content: '';
        position: absolute;
        inset: 0 0 auto;
        height: 8px;
        z-index: 2;
        cursor: row-resize;
        pointer-events: auto;
        background: var(--dsw-alias-border-l4);
        opacity: 0.45;
        -webkit-mask-image: linear-gradient(#000, #000);
        -webkit-mask-size: 44px 4px;
        -webkit-mask-position: center 2px;
        -webkit-mask-repeat: no-repeat;
        mask-image: linear-gradient(#000, #000);
        mask-size: 44px 4px;
        mask-position: center 2px;
        mask-repeat: no-repeat;
        transition: opacity 120ms ease;
      }
      [data-conversation-content][data-content-phase="active"] [data-composer-card]:has([data-composer-input]):hover::before,
      [data-composer-card][data-ws-composer-resizing]::before {
        opacity: 1;
      }
      [data-conversation-content]:has([data-conversation-composer-overlay]) [data-composer-card]::before {
        display: none;
      }
      @media (pointer: coarse) {
        [data-conversation-content][data-content-phase="active"] [data-composer-card]:has([data-composer-input])::before {
          display: none;
        }
      }
    `

    /** null means "follow the built-in theme setting". */
    const values = { text: null, code: null, terminal: null }
    let disposeLayer
    /** null means "follow the built-in 14-line composer cap". */
    let composerHeight = null
    let composerDrag = null
    let lastGripTap = null

    function loadValues() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return
        const data = JSON.parse(raw)
        for (const role of ROLE_ORDER) {
          const meta = ROLES[role]
          const value = data == null ? undefined : data[role]
          if (Number.isInteger(value) && value >= meta.min && value <= meta.max) {
            values[role] = value
          }
        }
      } catch {
        /* ignore corrupt storage */
      }
    }

    function saveValues() {
      try {
        const data = {}
        for (const role of ROLE_ORDER) {
          if (values[role] != null) data[role] = values[role]
        }
        if (Object.keys(data).length === 0) window.localStorage.removeItem(STORAGE_KEY)
        else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      } catch {
        /* storage can be unavailable; overrides still apply for this session */
      }
    }

    function applyTheme(theme) {
      const tokens = {}
      for (const role of ROLE_ORDER) {
        const value = values[role]
        if (value != null) {
          tokens[ROLES[role].token] = { light: `${value}px`, dark: `${value}px` }
        }
      }
      const previous = disposeLayer
      if (Object.keys(tokens).length > 0) {
        disposeLayer = theme.overrideTokens(SOURCE, tokens)
      } else {
        disposeLayer = undefined
      }
      if (previous) previous()
    }

    function setValue(role, value, theme) {
      const meta = ROLES[role]
      if (value == null) {
        values[role] = null
      } else {
        const parsed = Number(value)
        if (!Number.isFinite(parsed)) return
        values[role] = Math.min(meta.max, Math.max(meta.min, Math.round(parsed)))
      }
      saveValues()
      applyTheme(theme)
    }

    function composerLimit() {
      const viewport = Number.isFinite(window.innerHeight) && window.innerHeight > 0
        ? window.innerHeight
        : 800
      return Math.max(COMPOSER_MIN, Math.min(COMPOSER_MAX_PX, Math.round(viewport * COMPOSER_MAX_RATIO)))
    }

    function loadComposerHeight() {
      try {
        const raw = window.localStorage.getItem(COMPOSER_STORAGE_KEY)
        if (raw === null) return
        const parsed = Number(raw)
        if (!Number.isInteger(parsed)) return
        composerHeight = Math.min(composerLimit(), Math.max(COMPOSER_MIN, parsed))
      } catch {
        /* ignore corrupt storage */
      }
    }

    function saveComposerHeight() {
      try {
        if (composerHeight === null) window.localStorage.removeItem(COMPOSER_STORAGE_KEY)
        else window.localStorage.setItem(COMPOSER_STORAGE_KEY, String(composerHeight))
      } catch {
        /* storage can be unavailable; the height still applies for this session */
      }
    }

    function applyComposerHeight() {
      const root = document.documentElement
      if (composerHeight === null) root.style.removeProperty(COMPOSER_VAR)
      else root.style.setProperty(COMPOSER_VAR, `${composerHeight}px`)
    }

    function FontSizeRow({ t, role, initial, set }) {
      const meta = ROLES[role]
      const [value, setLocal] = useState(initial)
      const [custom, setCustom] = useState(initial != null && !meta.presets.includes(initial))
      const [draft, setDraft] = useState(String(initial == null ? meta.fallback : initial))
      const inputRef = useRef(null)
      const selectValue = value == null ? 'inherit' : custom ? 'custom' : String(value)

      function choose(event) {
        const next = event.target.value
        if (next === 'inherit') {
          setLocal(null)
          setCustom(false)
          set(null)
          return
        }
        if (next === 'custom') {
          setCustom(true)
          setDraft(String(value == null ? meta.fallback : value))
          window.setTimeout(() => {
            if (inputRef.current) inputRef.current.focus()
          }, 0)
          return
        }
        const parsed = Number(next)
        setLocal(parsed)
        setCustom(false)
        setDraft(String(parsed))
        set(parsed)
      }

      function commit() {
        if (draft.trim() === '') {
          setDraft(String(value == null ? meta.fallback : value))
          return
        }
        const parsed = Number(draft)
        if (!Number.isFinite(parsed)) {
          setDraft(String(value == null ? meta.fallback : value))
          return
        }
        const next = Math.min(meta.max, Math.max(meta.min, Math.round(parsed)))
        setLocal(next)
        setDraft(String(next))
        setCustom(!meta.presets.includes(next))
        set(next)
      }

      return h(
        'div',
        { className: 'dsws-row' },
        h(
          'div',
          { className: 'dsws-row-text' },
          h('div', { className: 'dsws-title' }, t(`font.${role}.title`)),
          h('div', { className: 'dsws-desc' }, t(`font.${role}.description`)),
        ),
        h(
          'div',
          { className: 'dsws-control' },
          h(
            'div',
            { className: 'dsws-select-wrap' },
            h(
              'select',
              {
                className: 'dsws-select',
                value: selectValue,
                'aria-label': t(`font.${role}.title`),
                onChange: choose,
              },
              h('option', { value: 'inherit' }, t('font.inherit')),
              meta.presets.map(preset => h('option', { key: preset, value: String(preset) }, String(preset))),
              h('option', { value: 'custom' }, t('font.custom')),
            ),
          ),
          custom
            ? h('input', {
                ref: inputRef,
                className: 'dsws-input',
                type: 'number',
                min: meta.min,
                max: meta.max,
                step: 1,
                value: draft,
                'aria-label': t('font.customValue'),
                onChange: event => setDraft(event.target.value),
                onBlur: commit,
                onKeyDown: event => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    commit()
                    event.currentTarget.blur()
                  }
                },
              })
            : null,
          value == null ? null : h('span', { className: 'dsws-unit' }, t('font.unit')),
        ),
      )
    }

    return {
      inject: ['slots', 'theme', 'locale'],
      apply(ctx) {
        loadValues()

        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'wide-screen: dictionaries')

        ctx.effect(() => {
          applyTheme(ctx.theme)
          return () => {
            if (disposeLayer) disposeLayer()
            disposeLayer = undefined
          }
        }, 'wide-screen: font overrides')

        ctx.effect(() => {
          const previous = document.getElementById(STYLE_ID)
          if (previous) previous.remove()
          const style = document.createElement('style')
          style.id = STYLE_ID
          style.textContent = STYLES
          document.head.appendChild(style)
          return () => {
            style.remove()
          }
        }, 'wide-screen: styles')

        ctx.effect(() => {
          loadComposerHeight()
          applyComposerHeight()

          const setDragging = active => {
            const body = document.body
            if (body === null) return
            body.style.cursor = active ? 'row-resize' : ''
            body.style.userSelect = active ? 'none' : ''
          }
          const cardFrom = target => target instanceof Element
            ? target.closest('[data-composer-card]')
            : null
          const isActiveCard = card => {
            const content = card.closest('[data-conversation-content]')
            return content !== null && content.getAttribute('data-content-phase') === 'active'
          }
          const onPointerDown = event => {
            if (event.button !== 0 || event.isPrimary === false || event.pointerType === 'touch') return
            const card = cardFrom(event.target)
            if (card === null || !isActiveCard(card)) return
            const rect = card.getBoundingClientRect()
            if (event.clientY < rect.top - 2 || event.clientY > rect.top + COMPOSER_EDGE) return
            const now = Date.now()
            if (lastGripTap !== null && lastGripTap.card === card && now - lastGripTap.at < 350) {
              lastGripTap = null
              event.preventDefault()
              event.stopPropagation()
              composerHeight = null
              applyComposerHeight()
              saveComposerHeight()
              return
            }
            const scroll = card.querySelector('[data-input-scroll]')
            if (scroll === null) return
            const startHeight = scroll.getBoundingClientRect().height
            if (startHeight <= 0) return
            event.preventDefault()
            event.stopPropagation()
            composerDrag = {
              card,
              pointerId: event.pointerId,
              startY: event.clientY,
              startHeight,
              height: startHeight,
              previousHeight: composerHeight,
              moved: false,
            }
            card.setAttribute('data-ws-composer-resizing', '')
            setDragging(true)
            try {
              card.setPointerCapture(event.pointerId)
            } catch {
              /* capture is optional */
            }
          }
          const onPointerMove = event => {
            const drag = composerDrag
            if (drag === null || event.pointerId !== drag.pointerId) return
            event.preventDefault()
            const next = Math.min(
              composerLimit(),
              Math.max(COMPOSER_MIN, Math.round(drag.startHeight + drag.startY - event.clientY)),
            )
            if (Math.abs(next - drag.startHeight) >= 2) drag.moved = true
            drag.height = next
            composerHeight = next
            applyComposerHeight()
          }
          const finishDrag = event => {
            const drag = composerDrag
            if (drag === null) return
            if (event !== undefined && event.pointerId !== drag.pointerId) return
            composerDrag = null
            try {
              drag.card.releasePointerCapture(drag.pointerId)
            } catch {
              /* capture may already be gone */
            }
            drag.card.removeAttribute('data-ws-composer-resizing')
            setDragging(false)
            if (drag.moved) {
              lastGripTap = null
              composerHeight = drag.height
              saveComposerHeight()
            } else {
              lastGripTap = { card: drag.card, at: Date.now() }
              composerHeight = drag.previousHeight
            }
            applyComposerHeight()
          }
          const onDoubleClick = event => {
            if (event.button !== 0) return
            const card = cardFrom(event.target)
            if (card === null || !isActiveCard(card)) return
            const rect = card.getBoundingClientRect()
            if (event.clientY < rect.top - 2 || event.clientY > rect.top + COMPOSER_EDGE) return
            event.preventDefault()
            event.stopPropagation()
            lastGripTap = null
            composerHeight = null
            applyComposerHeight()
            saveComposerHeight()
          }
          const onResize = () => {
            if (composerHeight === null) return
            const next = Math.min(composerHeight, composerLimit())
            if (next === composerHeight) return
            composerHeight = next
            applyComposerHeight()
            saveComposerHeight()
          }

          document.addEventListener('pointerdown', onPointerDown, true)
          document.addEventListener('pointermove', onPointerMove, { capture: true, passive: false })
          document.addEventListener('pointerup', finishDrag, true)
          document.addEventListener('pointercancel', finishDrag, true)
          document.addEventListener('dblclick', onDoubleClick, true)
          window.addEventListener('resize', onResize)
          const onBlur = () => finishDrag()
          window.addEventListener('blur', onBlur)

          return () => {
            document.removeEventListener('pointerdown', onPointerDown, true)
            document.removeEventListener('pointermove', onPointerMove, true)
            document.removeEventListener('pointerup', finishDrag, true)
            document.removeEventListener('pointercancel', finishDrag, true)
            document.removeEventListener('dblclick', onDoubleClick, true)
            window.removeEventListener('resize', onResize)
            window.removeEventListener('blur', onBlur)
            if (composerDrag !== null) {
              composerDrag.card.removeAttribute('data-ws-composer-resizing')
              composerDrag = null
            }
            setDragging(false)
            composerHeight = null
            composerDrag = null
            lastGripTap = null
            document.documentElement.style.removeProperty(COMPOSER_VAR)
          }
        }, 'wide-screen: composer height')

        ROLE_ORDER.forEach((role, index) => {
          ctx.slots.inject('settings.general.item', () =>
            ctx.slots.register(
              {
                name: 'settings.general.item',
                id: `wide-screen-${role}`,
                order: 20 + index,
                locale: NS,
                inject: () => ({
                  role,
                  initial: values[role],
                  set: value => setValue(role, value, ctx.theme),
                }),
              },
              FontSizeRow,
            ),
          )
        })
      },
    }
  },
})
