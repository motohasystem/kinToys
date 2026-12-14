// ヘルプモード
//
// ポップアップ／オプション画面の「?」ボタンで入るモード。
// モード中は data-kintoys-help="<機能ID>" を持つ要素（kinToys のボタン類）にカーソルを合わせると
// 短い説明を吹き出しで表示し、クリックするとその機能のヘルプページ（Webサイト）を新しいタブで開く。
//
// ヘルプページは拡張に同梱せず、kinToys の Web サイト（kintoys.app。リポジトリは motohasystem/kinToysWeb）に置く。
// 機能ごとに 1 ページなので、ページ別のアクセス数がそのまま機能別の関心度になる。
//
// このモジュールは chrome.* API に依存しない（kintone のページ内スクリプトからも使うため）。

// kinToys の Web サイトのURL（末尾スラッシュなし）
export const HELP_BASE_URL = "https://kintoys.app";

// ヘルプ対象の要素に付ける属性（値は機能ID）
export const HELP_ATTR = "data-kintoys-help";

// 機能ID = ヘルプページのファイル名（kinToysWeb の help/<機能ID>.html と en/help/<機能ID>.html）。
// 追加するときは _locales の help_<機能ID>_title / _summary と、kinToysWeb のページ・目次（help/index.html）も増やす。
export const HELP_FEATURES = [
    "quick-copy",
    "grab-copy",
    "delimiter",
    "record-format",
    "toggle",
    "template",
    "image-copy",
    "linebreak",
    "record-json-paste",
    "subtable-importer",
    "field-setting-copy",
    "filter-copy",
    "plugin-config",
    "simple-url",
] as const;

export type HelpFeature = typeof HELP_FEATURES[number];

// 吹き出しに出す文言（_locales の help_* キー → 文言）
export type HelpTexts = { [key: string]: string };

export type HelpLang = "ja" | "en";

// ヘルプページは日本語と英語のみ。日本語以外の言語設定では英語ページを開く。
export function helpLang(lang: string | undefined): HelpLang {
    return lang === "ja" ? "ja" : "en";
}

export function isHelpFeature(value: string | null | undefined): value is HelpFeature {
    return value != null && (HELP_FEATURES as readonly string[]).includes(value);
}

// 機能のヘルプページURL。feature を省略すると目次ページ。
// 日本語は /help/<機能ID>、英語は /en/help/<機能ID>（サイトの既定言語が日本語のため）。
export function helpUrl(lang: string | undefined, feature?: HelpFeature): string {
    const base = `${HELP_BASE_URL}${helpLang(lang) === "ja" ? "" : "/en"}/help/`;
    return feature ? base + feature : base;
}

// i18n のメッセージ一覧から help_* キーだけを取り出す（ページ内スクリプトへ渡すため）
export function collectHelpTexts(messages: { [key: string]: { message: string } }): HelpTexts {
    const texts: HelpTexts = {};
    for (const key of Object.keys(messages)) {
        if (key.startsWith("help_")) texts[key] = messages[key].message;
    }
    return texts;
}

const STYLE_ID = "kintoys-help-mode-style";
const TOOLTIP_ID = "kintoys-help-mode-tooltip";
const BANNER_ID = "kintoys-help-mode-banner";
const ACCENT = "#F09200";

export type HelpModeOptions = {
    lang: string | undefined;
    texts: HelpTexts;
    exitOnOpen?: boolean;       // ヘルプページを開いたらモードを抜ける
    onStop?: () => void;        // モードを抜けたときに呼ばれる
};

export class HelpMode {
    private options: HelpModeOptions | null = null;
    private current: Element | null = null;

    get active(): boolean {
        return this.options != null;
    }

    start(options: HelpModeOptions) {
        if (this.active) this.stop();
        this.options = options;

        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `
[${HELP_ATTR}] { outline: 2px dashed ${ACCENT} !important; outline-offset: 2px !important; cursor: help !important; }
[${HELP_ATTR}] * { cursor: help !important; }
#${TOOLTIP_ID} { position: fixed; z-index: 2147483647; max-width: 320px; box-sizing: border-box; padding: 10px 12px;
  background: #222; color: #fff; border-radius: 6px; box-shadow: 0 4px 14px rgba(0,0,0,.35);
  font: 13px/1.5 "Segoe UI", "Hiragino Sans", "Noto Sans JP", Arial, sans-serif; text-align: left; white-space: normal; pointer-events: none; }
#${TOOLTIP_ID} b { display: block; margin-bottom: 2px; font-size: 14px; color: #FFC266; }
#${TOOLTIP_ID} i { display: block; margin-top: 6px; font-style: normal; font-size: 12px; color: #FFC266; }
#${BANNER_ID} { position: fixed; z-index: 2147483646; bottom: 8px; left: 50%; transform: translateX(-50%); max-width: 90vw;
  display: flex; align-items: center; gap: 12px; padding: 8px 14px; background: ${ACCENT}; color: #fff; border-radius: 6px;
  box-shadow: 0 4px 14px rgba(0,0,0,.3); font: 13px/1.5 "Segoe UI", "Hiragino Sans", "Noto Sans JP", Arial, sans-serif; }
#${BANNER_ID} button { flex: none; padding: 2px 10px; border: 1px solid #fff; border-radius: 4px; background: transparent; color: #fff; font: inherit; cursor: pointer; }
`;
        document.head.appendChild(style);

        // 画面下部の案内バー（使い方と終了ボタン）
        const banner = document.createElement("div");
        banner.id = BANNER_ID;
        const text = document.createElement("span");
        text.textContent = this.text("help_mode_banner");
        const exit = document.createElement("button");
        exit.type = "button";
        exit.textContent = this.text("help_mode_exit");
        exit.addEventListener("click", () => this.stop());
        banner.append(text, exit);
        document.body.appendChild(banner);

        // kinToys 自身のクリック処理より先に受け取るため、capture で登録する
        document.addEventListener("mousemove", this.onMove, true);
        document.addEventListener("click", this.onClick, true);
        document.addEventListener("keydown", this.onKeydown, true);
    }

    stop() {
        if (!this.active) return;
        const onStop = this.options?.onStop;
        this.options = null;
        this.current = null;
        document.removeEventListener("mousemove", this.onMove, true);
        document.removeEventListener("click", this.onClick, true);
        document.removeEventListener("keydown", this.onKeydown, true);
        document.getElementById(STYLE_ID)?.remove();
        document.getElementById(TOOLTIP_ID)?.remove();
        document.getElementById(BANNER_ID)?.remove();
        onStop?.();
    }

    private text(key: string): string {
        return this.options?.texts[key] ?? "";
    }

    // カーソル位置にあるヘルプ対象を探す。
    // 無効化のオーバーレイ等が上に重なっていても拾えるよう、重なっている要素をすべて調べる。
    private findTarget(event: MouseEvent): Element | null {
        const direct = (event.target as Element | null)?.closest?.(`[${HELP_ATTR}]`);
        if (direct) return direct;
        for (const el of document.elementsFromPoint(event.clientX, event.clientY)) {
            const hit = el.closest(`[${HELP_ATTR}]`);
            if (hit) return hit;
        }
        return null;
    }

    private onMove = (event: MouseEvent) => {
        const target = this.findTarget(event);
        if (target === this.current) return;
        this.current = target;
        document.getElementById(TOOLTIP_ID)?.remove();
        if (target == null) return;

        const feature = target.getAttribute(HELP_ATTR);
        if (!isHelpFeature(feature)) return;
        const key = feature.replace(/-/g, "_");

        const tooltip = document.createElement("div");
        tooltip.id = TOOLTIP_ID;
        const title = document.createElement("b");
        title.textContent = this.text(`help_${key}_title`);
        const summary = document.createElement("span");
        summary.textContent = this.text(`help_${key}_summary`);
        const hint = document.createElement("i");
        hint.textContent = this.text("help_mode_hint");
        tooltip.append(title, summary, hint);
        document.body.appendChild(tooltip);

        // 対象の下（入りきらなければ上）に、画面からはみ出さないように置く
        const rect = target.getBoundingClientRect();
        const box = tooltip.getBoundingClientRect();
        const margin = 8;
        let top = rect.bottom + margin;
        if (top + box.height > window.innerHeight - margin) top = rect.top - box.height - margin;
        top = Math.max(margin, Math.min(top, window.innerHeight - box.height - margin));
        const left = Math.max(margin, Math.min(rect.left, window.innerWidth - box.width - margin));
        tooltip.style.top = `${top}px`;
        tooltip.style.left = `${left}px`;
    };

    private onClick = (event: MouseEvent) => {
        const target = this.findTarget(event);
        if (target == null) return;   // 対象外のクリックは通常どおり通す（ダイアログを開く操作などのため）
        const feature = target.getAttribute(HELP_ATTR);
        if (!isHelpFeature(feature)) return;

        // 本来の動作（コピー・貼り付け・設定変更）は行わない
        event.preventDefault();
        event.stopImmediatePropagation();
        window.open(helpUrl(this.options?.lang, feature), "_blank", "noopener");
        if (this.options?.exitOnOpen) this.stop();
    };

    private onKeydown = (event: KeyboardEvent) => {
        if (event.key === "Escape") this.stop();
    };
}
