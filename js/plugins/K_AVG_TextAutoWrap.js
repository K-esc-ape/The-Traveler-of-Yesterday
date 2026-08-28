/*:
 * @plugindesc 视觉对齐换行：第一行26字，后续行32字，并统一起始X
 * @author 虚构
 * @help 直接使用，无需配置。
 */

(function() {
    var BASE_COUNT = 26;      // 第一行字数
    var EXTRA_COUNT = 6;      // 后续行增加的字数（使右端对齐）

    function insertBreaks(text) {
        if (!text || typeof text !== 'string') return text;
        // 清除控制符
        var clean = text.replace(/[\x00-\x1F\x7F-\x9F]/g, '')
                        .replace(/\x1b\[.*?[a-zA-Z]/g, '')
                        .replace(/\\[A-Z]+\\/g, '')
                        .replace(/\\[A-Z]+/g, '');
        if (clean.length <= BASE_COUNT) return text;
        
        var result = '';
        var cnt = 0;
        var lineIndex = 0;  // 当前行号（0=第一行）
        var threshold = BASE_COUNT;
        
        for (var i = 0; i < clean.length; i++) {
            var ch = clean[i];
            result += ch;
            if (ch.match(/[\u4e00-\u9fa5]/)) {
                cnt++;
                if (cnt >= threshold && i < clean.length - 1) {
                    result += '\n';
                    cnt = 0;
                    lineIndex++;
                    // 从第二行开始，阈值增加 EXTRA_COUNT
                    threshold = (lineIndex === 0) ? BASE_COUNT : BASE_COUNT + EXTRA_COUNT;
                }
            }
        }
        return result;
    }

    // 拦截消息添加
    var _addText = Window_Message.prototype.addText;
    Window_Message.prototype.addText = function(text) {
        _addText.call(this, insertBreaks(text));
    };
    var _gameAdd = Game_Message.prototype.add;
    Game_Message.prototype.add = function(text) {
        _gameAdd.call(this, insertBreaks(text));
    };

    // 强制所有行从相同的X开始（脸图右侧）
    Window_Message.prototype.newLineX = function() {
        if (this._messageFaceName && this._messageFaceName !== "") {
            return this.faceWidth() + 6;
        } else {
            return 0;
        }
    };
})();