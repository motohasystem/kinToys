export class Names {

    // DOMノード取得のクラス設定
    static readonly Classes = {
        query_selector_class_subtable: ".subtable-row-gaia",    // 詳細画面のサブテーブルの親要素DIVが持つクラス
        query_selector_add_row_button: ".add-row-image-gaia"    // サブテーブルの追加ボタンが持つクラス
    };

    static readonly Ids = {
        id_fillin_template: "textarea_fillin_template",
        id_radio_csv_tsv: "radio_csv_tsv",      // csv または tsv のラジオボタンID
        id_radio_cell_record: "radio_cell_record",  // off, cell, row, record, link のラジオボタンID（off はクリックコピーをしない）
        id_radio_data_template: "radio_data_template",  // template, csv/tsv, json のラジオボタンID
        id_popup_preview: "textarea_clipboard_preview", // ポップアップのプレビュー領域
        id_applied_template: "applied_template", // 適用中テンプレートの表示領域

        id_enable_break_multiline: "enable_break_multiline",  // 複数行文字列の改行設定のチェックボックスID

        // オプション画面
        id_input_template_name: "input_template_name",
        id_select_template_history: "select_template_history",

        id_checkbox_on_off: "checkbox_on_off",        // 有効無効チェックボックスのID

        // コピペアイコン
        id_copy_button: "copy_button",  // コピペアイコンのID
        id_paste_button: "paste_button",  // コピペアイコンのID

        id_checkbox_imagecopy_button: "enable_imagecopy_button",  // 画像コピーのチェックボックスID
        id_enable_subtable_importer: "enable_subtable_importer",  // サブテーブルインポータのチェックボックスID

        id_field_setting_copy_pretty: "field_setting_copy_pretty"  // フィールド設定を整形JSONでコピーするチェックボックスID

    };

    // chrome.storage.local に格納するキー（utils.ts の Utils.LOCAL_KEYS と一致させること）
    static readonly LOCAL_KEYS = ["template_history", "textarea_fillin_template"];

    static readonly Messages = {
        changeBreaklineOption: "changeBreaklineOption",
        copySimpleUrl: "copySimpleUrl",
        changePopupOptions: "changePopupOptions",
        loadPopupOptions: "loadPopupOptions",
        requestPopupOptions: "requestPopupOptions",
        helpModeStart: "helpModeStart"   // ヘルプモードの開始（popup → content_script → embedding_script）
    };

    static readonly Events = {

        table_copy_button_clicked: "tableCopyButtonClicked",    // テーブル抽出ボタン
        template_copy_button_clicked: "templateCopyButtonClicked",    // テンプレートコピーボタン
        record_json_paste_preview: "recordJsonPastePreview",    // レコードJSON貼り付けの対象確認
        record_json_paste_apply: "recordJsonPasteApply",    // レコードJSON貼り付けの反映
        record_json_paste_result: "recordJsonPasteResult"    // レコードJSON貼り付けの結果（embedding_script → content_script）
    };

    static readonly Labels = {
        // コピペアイコン
        icon_field_setting_copy: "⬆️",
        icon_field_setting_paste: "⬇️",

        // ポップアップウィンドウ
        label_table_copy_button: 'Copy',  // #button_table_copy ボタンのラベル
        label_template_imagecopy_button: 'Image Copy'  // #button_template_copy ボタンのラベル

    };
}