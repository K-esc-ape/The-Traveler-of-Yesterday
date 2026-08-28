/*:
 * @plugindesc 独立调整消息窗口宽度（不影响换行、脸图等其他功能）
 * @author 虚构
 * @param WidthOffset
 * @text 宽度减少量
 * @desc 在原宽度基础上减少的像素值（正数减少，负数增加）
 * @type number
 * @default 140
 * @help 
 * 只修改 Window_Message.prototype.windowWidth，不涉及其他任何方法。
 * 可安全与其他消息插件共存。
 * 放置顺序：建议放在所有消息相关插件的**最下面**（或至少在其他换行插件之后）。
 */

(function() {
    var parameters = PluginManager.parameters('AdjustMessageWindowWidth');
    var offset = Number(parameters['WidthOffset'] || 140);

    var _windowWidth = Window_Message.prototype.windowWidth;
    Window_Message.prototype.windowWidth = function() {
        return _windowWidth.call(this) - offset;
    };
})();