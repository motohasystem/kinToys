// クリップボード等の外部から受け取った HTML を、ページへ innerHTML で入れる前に無害化する。
// リッチエディターの初期値（書式付きテキスト）を通すことが目的なので、
// スクリプト実行につながる要素・属性・URL だけを取り除き、書式は残す。

// 中身ごと取り除く要素
const REMOVE_ELEMENTS = new Set([
    "script", "iframe", "frame", "frameset", "object", "embed", "applet",
    "style", "link", "meta", "base", "form", "input", "button", "textarea", "select",
    "svg", "math", "template", "noscript",
]);

// URL を値に持つ属性
const URL_ATTRIBUTES = new Set(["href", "src", "action", "formaction", "xlink:href", "background", "poster", "srcset"]);

// 許可する URL スキーム（相対 URL・アンカーはスキームなしとして許可）
const SAFE_URL_RE = /^(?:https?:|mailto:|tel:|#|\/|\.|[^:]*$)/i;

export class HtmlSanitizer {
    static sanitize(html: string): string {
        // <template> の中身は不活性なので、解析中に onerror 等が発火しない
        const template = document.createElement("template");
        template.innerHTML = html;
        this._clean(template.content);
        return template.innerHTML;
    }

    static _clean(root: ParentNode) {
        for (const el of Array.from(root.children)) {
            if (REMOVE_ELEMENTS.has(el.localName)) {
                el.remove();
                continue;
            }
            for (const attr of Array.from(el.attributes)) {
                const name = attr.name.toLowerCase();
                if (name.startsWith("on") || name === "srcdoc") {
                    el.removeAttribute(attr.name);
                } else if (URL_ATTRIBUTES.has(name) && !this._isSafeUrl(attr.value)) {
                    el.removeAttribute(attr.name);
                }
            }
            this._clean(el);
        }
    }

    // 制御文字・空白を除いてからスキームを判定する（"java\tscript:" 等の回避対策）
    static _isSafeUrl(value: string): boolean {
        const normalized = value.replace(/[\u0000- \u007f-\u009f]/g, "");
        return SAFE_URL_RE.test(normalized);
    }
}
