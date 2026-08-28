//=============================================================================
// MessageOptionPosition.js (精简版：仅选项位置 + 脸图右置)
//=============================================================================
/*:
 * @plugindesc 自定义选项窗口位置与脸图方向（无换行干预）
 * @author 虚构箱庭
 *
 * @param ChoiceVerticalAlign
 * @text 选项窗口垂直位置
 * @type select
 * @option 上 @value top
 * @option 中 @value middle
 * @option 下 @value bottom
 * @default top
 *
 * @param ChoiceBorderDistance
 * @text 距离边框（像素）
 * @type number @default 0
 *
 * @param ChoiceHorizontalOffset
 * @text 选项窗口水平偏移
 * @type number @default 0
 *
 * @param FacePosition
 * @text 脸图位置
 * @type select
 * @option 左 @value left
 * @option 右 @value right
 * @default left
 *
 * @param FaceMirror
 * @text 脸图翻转
 * @type boolean @on 是 @off 否 @default true
 *
 * @help
 * 仅提供选项窗口位置调整和脸图右置功能。
 * 不干预文字换行，可与任何换行插件共存。
 */

(function() {
    var parameters = PluginManager.parameters('MessageOptionPosition');
    var choiceVerticalAlign = String(parameters['ChoiceVerticalAlign'] || 'top');
    var choiceBorderDistance = Number(parameters['ChoiceBorderDistance'] || 0);
    var choiceHorizontalOffset = Number(parameters['ChoiceHorizontalOffset'] || 0);
    var facePosition = String(parameters['FacePosition'] || 'left');
    var faceMirror = parameters['FaceMirror'] === 'true';

    // 1. 选项窗口位置
    var _Window_ChoiceList_updatePlacement = Window_ChoiceList.prototype.updatePlacement;
    Window_ChoiceList.prototype.updatePlacement = function() {
        _Window_ChoiceList_updatePlacement.call(this);
        var mw = SceneManager._scene._messageWindow;
        if (choiceVerticalAlign === 'top') {
            this.y = mw.y + choiceBorderDistance;
        } else if (choiceVerticalAlign === 'middle') {
            this.y = mw.y + (mw.height - this.height) / 2;
        } else if (choiceVerticalAlign === 'bottom') {
            this.y = mw.y + mw.height - this.height - choiceBorderDistance;
        }
        this.x += choiceHorizontalOffset;
    };

    // 2. 脸图右置绘制
    var _Window_Message_drawFace = Window_Message.prototype.drawFace;
    Window_Message.prototype.drawFace = function(faceName, faceIndex, x, y, width, height) {
        if (facePosition === 'left') {
            _Window_Message_drawFace.call(this, faceName, faceIndex, x, y, width, height);
            return;
        }
        width = width || Window_Base._faceWidth;
        height = height || Window_Base._faceHeight;
        var bitmap = ImageManager.loadFace(faceName);
        var pw = Window_Base._faceWidth;
        var ph = Window_Base._faceHeight;
        var sw = Math.min(width, pw);
        var sh = Math.min(height, ph);
        var sx = faceIndex % 4 * pw;
        var sy = Math.floor(faceIndex / 4) * ph;
        var dx = this.contents.width - sw - 6;

        if (faceMirror) {
            var ctx = this.contents._context;
            ctx.save();
            ctx.translate(dx + sw, 0);
            ctx.scale(-1, 1);
            this.contents.blt(bitmap, sx, sy, sw, sh, 0, y, sw, sh);
            ctx.restore();
        } else {
            this.contents.blt(bitmap, sx, sy, sw, sh, dx, y, sw, sh);
        }
    };

    // 3. 文字左对齐（脸图在右时，文字从左边顶格开始）
    var _Window_Message_newLineX = Window_Message.prototype.newLineX;
    Window_Message.prototype.newLineX = function() {
        if (facePosition === 'right') return 0;
        return _Window_Message_newLineX.call(this);
    };
})();